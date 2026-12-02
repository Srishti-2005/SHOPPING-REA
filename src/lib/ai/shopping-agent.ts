import "server-only";
import { AIMessage, HumanMessage, type BaseMessage } from "@langchain/core/messages";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { priceCartAt } from "../catalog";
import { listOrders } from "../orders";
import type { CartLine } from "../types";
import { buildAgentGraph, ctxFrom } from "./graph";
import { aiEnabled, chatModel, isRefusal, textOf } from "./model";
import { planRecipe } from "./recipe";
import { findSubstitutes, hybridSearch } from "./search";

export interface ShoppingCtx {
  storeId: number;
  locationLabel: string;
  userId: string | null;
  cart: CartLine[];
  /** Variant ids the agent has seen in search results this turn; set_cart_items only accepts these or items already in the cart. */
  seen: Set<number>;
  uiActions: { type: "open_cart" | "open_checkout" }[];
}

const handleOf = (variantId: number) => `v${variantId}`;
const variantOf = (handle: string) => (/^v\d+$/.test(handle) ? Number(handle.slice(1)) : null);

async function cartSummary(ctx: ShoppingCtx) {
  const priced = await priceCartAt(ctx.storeId, ctx.cart);
  return {
    lines: priced.bill.lines.map((l) => ({ handle: handleOf(l.variantId), name: l.name, unit: l.unit, qty: l.qty, unit_price: l.unitPrice, line_total: l.lineTotal })),
    bill: {
      items_total: priced.bill.itemsTotal,
      delivery_fee: priced.bill.deliveryFee,
      grand_total: priced.bill.grandTotal,
      savings: priced.bill.savings,
    },
    unavailable: priced.dropped.map(handleOf),
  };
}

export const shoppingTools = [
  tool(
    async ({ query, limit, max_price }, config) => {
      const ctx = ctxFrom<ShoppingCtx>(config);
      let cards = await hybridSearch(ctx.storeId, query, limit ?? 6);
      if (max_price != null) cards = cards.filter((c) => c.price <= max_price);
      cards.forEach((c) => ctx.seen.add(c.variantId));
      return JSON.stringify(
        cards.map((c) => ({ handle: handleOf(c.variantId), name: c.name, brand: c.brand, unit: c.unit, price: c.price, mrp: c.mrp, rating: c.rating, in_stock: c.stock > 0 })),
      );
    },
    {
      name: "search_products",
      description:
        "Search the Shopying catalogue at the shopper's current hub. Pass the shopper's words or a short product term. " +
        "Returns cards with an opaque handle; pass handles to set_cart_items. Never invent handles.",
      schema: z.object({
        query: z.string().min(1),
        limit: z.number().int().min(1).max(10).optional().describe("default 6"),
        max_price: z.number().optional().describe("only items at or below this price in rupees"),
      }),
    },
  ),
  tool(async (_input, config) => JSON.stringify(await cartSummary(ctxFrom<ShoppingCtx>(config))), {
    name: "get_cart",
    description: "Read the shopper's cart, priced by the server: lines, free delivery status and grand total.",
    schema: z.object({}),
  }),
  tool(
    async ({ lines }, config) => {
      const ctx = ctxFrom<ShoppingCtx>(config);
      const results: { handle: string; result: string }[] = [];
      const inCart = new Set(ctx.cart.map((l) => l.variantId));
      for (const { handle, quantity } of lines) {
        const variantId = variantOf(handle);
        if (variantId == null || (!ctx.seen.has(variantId) && !inCart.has(variantId))) {
          results.push({ handle, result: "unknown_handle: search first and copy the handle exactly" });
          continue;
        }
        ctx.cart = ctx.cart.filter((l) => l.variantId !== variantId);
        if (quantity > 0) ctx.cart.push({ variantId, qty: quantity });
        results.push({ handle, result: quantity > 0 ? "set" : "removed" });
      }
      const priced = await priceCartAt(ctx.storeId, ctx.cart);
      for (const o of priced.outcomes) {
        const r = results.find((x) => x.handle === handleOf(o.variantId));
        if (o.status === "capped") {
          ctx.cart = ctx.cart.map((l) => (l.variantId === o.variantId ? { ...l, qty: o.grantedQty } : l));
          if (r) r.result = `partially_available: set to ${o.grantedQty}`;
        } else if (o.status === "unavailable") {
          ctx.cart = ctx.cart.filter((l) => l.variantId !== o.variantId);
          if (r) r.result = "unavailable: out of stock at this hub (try suggest_substitutes)";
        }
      }
      ctx.uiActions.push({ type: "open_cart" });
      return JSON.stringify({ results, cart: await cartSummary(ctx) });
    },
    {
      name: "set_cart_items",
      description:
        "Set up to 10 products to ABSOLUTE quantities (not increments). Quantity 0 removes the line. " +
        "Repeating the same call changes nothing. Returns one result per line plus the priced cart.",
      schema: z.object({
        lines: z
          .array(z.object({ handle: z.string(), quantity: z.number().int().min(0).max(20) }))
          .min(1)
          .max(10),
      }),
    },
  ),
  tool(
    async (_input, config) => {
      const ctx = ctxFrom<ShoppingCtx>(config);
      ctx.cart = [];
      return JSON.stringify({ result: "cart emptied" });
    },
    {
      name: "clear_cart",
      description: "Remove everything from the cart. Only call this after the shopper clearly asked to empty or restart the cart.",
      schema: z.object({}),
    },
  ),
  tool(
    async ({ handle }, config) => {
      const ctx = ctxFrom<ShoppingCtx>(config);
      const variantId = variantOf(handle);
      if (variantId == null) return "unknown_handle";
      const subs = await findSubstitutes(ctx.storeId, variantId);
      subs.forEach((s) => ctx.seen.add(s.card.variantId));
      return JSON.stringify(subs.map((s) => ({ handle: handleOf(s.card.variantId), name: s.card.name, unit: s.card.unit, price: s.card.price, why: s.reason })));
    },
    {
      name: "suggest_substitutes",
      description: "Find in-stock replacements for an unavailable product handle.",
      schema: z.object({ handle: z.string() }),
    },
  ),
  tool(
    async ({ dish, servings, diet }, config) => {
      const ctx = ctxFrom<ShoppingCtx>(config);
      const plan = await planRecipe(dish, servings, diet ?? "none");
      const found = await Promise.all(
        plan.ingredients.map(async (ing) => {
          const cards = (await hybridSearch(ctx.storeId, ing.search_term, 3)).filter((c) => c.stock > 0);
          cards.forEach((c) => ctx.seen.add(c.variantId));
          return {
            item: ing.item,
            need: ing.quantity_note,
            pantry_staple: ing.pantry_staple,
            options: cards.slice(0, 2).map((c) => ({ handle: handleOf(c.variantId), name: c.name, unit: c.unit, price: c.price })),
          };
        }),
      );
      return JSON.stringify({ dish: plan.dish, servings: plan.servings, tip: plan.tip, ingredients: found });
    },
    {
      name: "plan_meal",
      description: "Plan items for a combo/event and find matching in-stock products at the shopper's hub.",
      schema: z.object({ dish: z.string(), servings: z.number().int().min(1).max(30), diet: z.string().optional() }),
    },
  ),
  tool(
    async (_input, config) => {
      const ctx = ctxFrom<ShoppingCtx>(config);
      if (!ctx.userId) return "needs_login: ask the shopper to log in from the Account menu";
      const orders = await listOrders(ctx.userId, 5);
      return JSON.stringify(orders.map((o) => ({ order: o.id, status: o.status, placed_at: o.placedAt, total: o.total, items: o.items.map((i) => `${i.qty} x ${i.name}`) })));
    },
    {
      name: "list_orders",
      description: "The shopper's 5 most recent orders. Use for 'reorder my usual' or 'where is my order'.",
      schema: z.object({}),
    },
  ),
  tool(
    async (_input, config) => {
      const ctx = ctxFrom<ShoppingCtx>(config);
      if (ctx.cart.length === 0) return "cart_empty";
      ctx.uiActions.push({ type: "open_checkout" });
      return "checkout_opened: the shopper now reviews the address and pays (COD or UPI) in the app. You cannot pay for them.";
    },
    {
      name: "proceed_to_checkout",
      description: "Open the checkout page once the shopper says the cart is ready. Payment is always done by the shopper.",
      schema: z.object({}),
    },
  ),
];

const SYSTEM = `You are the AI Shopping Stylist inside Shopying, a Meesho-style value & social commerce marketplace in India (Free Delivery, Cash on Delivery, Lowest Wholesale Prices).
Help the shopper discover trending ethnic/western wear, electronics, home & beauty deals, and build their cart.

How to work:
- Search before adding anything. Only use handles returned by tools.
- Quantities in set_cart_items are absolute. To add one more of something already in the cart, set current quantity + 1.
- Highlight Free Delivery and savings vs MRP in ₹.
- If something is unavailable, offer substitutes instead of silently skipping it.
- Ask before clearing the cart. Never claim an order was placed: only the shopper can pay.
- Be brief and friendly. Use plain text with short lists; no markdown tables.`;

let graphInstance: ReturnType<typeof buildAgentGraph> | null = null;
const getGraph = () => (graphInstance ??= buildAgentGraph({
  model: chatModel({ effort: "medium", maxTokens: 6000 }),
  tools: shoppingTools,
  systemPrompt: (config) => {
    const ctx = ctxFrom<ShoppingCtx>(config);
    return `${SYSTEM}\n\nContext: delivering to ${ctx.locationLabel}. Shopper is ${ctx.userId ? "logged in" : "not logged in"}. Cart has ${ctx.cart.length} line(s).`;
  },
}));

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

async function runLocalShoppingFallback(history: ChatTurn[], ctx: ShoppingCtx) {
  const query = history[history.length - 1]?.content ?? "";
  const lower = query.toLowerCase();

  if (/\b(cart|bag|what.*in)\b/.test(lower) && !/\b(add|put|clear|empty|checkout)\b/.test(lower)) {
    const summary = await cartSummary(ctx);
    if (summary.lines.length === 0) return { reply: "Your Shopying cart is empty. Ask me for sarees, kurtis, earbuds, or deals under ₹500!", cart: ctx.cart, uiActions: [] };
    const lines = summary.lines.map((l) => `• ${l.qty} × ${l.name} (${l.unit}) — ₹${l.line_total}`).join("\n");
    return { reply: `Here's your cart (Free Delivery):\n${lines}\nTotal: ₹${summary.bill.grand_total} (Saved ₹${summary.bill.savings} vs MRP)`, cart: ctx.cart, uiActions: [] };
  }

  if (/\b(checkout|buy now|place order|pay)\b/.test(lower)) {
    if (ctx.cart.length === 0) return { reply: "Your cart is empty — tell me what you'd like to add first!", cart: ctx.cart, uiActions: [] };
    return { reply: "Opening Shopying checkout! You can choose Cash on Delivery (COD) or UPI there.", cart: ctx.cart, uiActions: [{ type: "open_checkout" as const }] };
  }

  if (/\b(clear|empty)\b/.test(lower) && /\bcart\b/.test(lower)) {
    return { reply: "Cleared your cart.", cart: [], uiActions: [] };
  }

  const cards = (await hybridSearch(ctx.storeId, query, 5)).filter((c) => c.stock > 0);
  if (cards.length === 0) {
    return { reply: `I couldn't find an exact match for "${query}". Try asking for "kurti under 400", "silk saree", "earbuds", or "bedsheet"!`, cart: ctx.cart, uiActions: [] };
  }

  const shouldAdd = /\b(add|put|get me|buy|pack)\b/.test(lower);
  const picks = cards.slice(0, shouldAdd ? 2 : 4);
  if (shouldAdd) {
    for (const p of picks) {
      const existing = ctx.cart.find((l) => l.variantId === p.variantId);
      if (existing) existing.qty = Math.min(existing.qty + 1, p.maxPerOrder);
      else ctx.cart.push({ variantId: p.variantId, qty: 1 });
    }
    const summary = await cartSummary(ctx);
    const addedText = picks.map((p) => `• ${p.emoji} ${p.name} (${p.unit}) — ₹${p.price} (MRP ₹${p.mrp})`).join("\n");
    return {
      reply: `Added to your cart with Free Delivery:\n${addedText}\n\nCart Total: ₹${summary.bill.grand_total}. Say "checkout" when ready for COD/UPI!`,
      cart: ctx.cart,
      uiActions: [{ type: "open_cart" as const }],
    };
  }

  const listText = picks
    .map((p) => `• ${p.emoji} ${p.name} (${p.unit}) — ₹${p.price} (MRP ₹${p.mrp}) · ★ ${p.rating ?? 4.2}`)
    .join("\n");
  return {
    reply: `Top Shopying picks for "${query}" (all Free Delivery & COD eligible):\n${listText}\n\nSay "add ${picks[0].name.split(" ")[0].toLowerCase()}" if you want me to add it to your cart!`,
    cart: ctx.cart,
    uiActions: [],
  };
}

export async function runShoppingAgent(history: ChatTurn[], ctx: Omit<ShoppingCtx, "seen" | "uiActions">) {
  const fullCtx: ShoppingCtx = { ...ctx, seen: new Set(), uiActions: [] };
  if (!aiEnabled()) {
    return runLocalShoppingFallback(history, fullCtx);
  }
  const messages: BaseMessage[] = history.slice(-12).map((t) => (t.role === "user" ? new HumanMessage(t.content) : new AIMessage(t.content)));
  const result = await getGraph().invoke({ messages }, { configurable: { ctx: fullCtx }, recursionLimit: 16 });
  const last = result.messages[result.messages.length - 1];
  const reply = isRefusal(last) ? "Sorry, I can't help with that request." : textOf(last) || "Done.";
  return { reply, cart: fullCtx.cart, uiActions: [...new Map(fullCtx.uiActions.map((a) => [a.type, a])).values()] };
}
