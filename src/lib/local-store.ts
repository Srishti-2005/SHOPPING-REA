import "server-only";
import { CATALOG, RIDERS, STORES } from "../../scripts/catalog-data";
import { DEFAULT_RULES, estimateEta, priceCart, type StockInfo } from "./pricing";
import { simulateStatus, STAGE_TEXT, STAGES } from "./orderSim";
import type { Bill, CartLine, OrderStatus, ProductCard, Store } from "./types";

export interface LocalCategory {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  emoji: string;
  sort: number;
}

export interface LocalProduct {
  id: number;
  name: string;
  brand: string;
  description: string;
  attributes: Record<string, string>;
  emoji: string;
  category_id: number;
  tags: string;
  rating: number;
  reviewCount: number;
  supplier: string;
  trusted: boolean;
}

export interface LocalVariant {
  id: number;
  product_id: number;
  unit_label: string;
  mrp: number;
}

export interface LocalInventory {
  store_id: number;
  variant_id: number;
  price: number;
  stock: number;
  max_per_order: number;
}

export interface LocalAddress {
  id: number;
  user_id: string;
  label: string;
  line1: string;
  area: string;
  lat: number;
  lng: number;
}

export interface LocalPaymentSession {
  id: string;
  user_id: string;
  store_id: number;
  address_id: number;
  lines: { variant_id: number; qty: number }[];
  bill: Bill;
  amount: number;
  status: "open" | "paid";
  expires_at: string;
}

export interface LocalOrder {
  id: number;
  user_id: string;
  store_id: number;
  address_snapshot: { label: string; line1: string; area: string; lat: number; lng: number };
  bill: Bill;
  payment_mode: string;
  status: OrderStatus;
  rider_id: number | null;
  eta_minutes: number;
  placed_at: string;
  delivered_at: string | null;
  lines: { variant_id: number; name: string; unit_label: string; emoji: string; qty: number; unit_price: number; mrp: number }[];
  events: { status: OrderStatus; at: string; note: string | null }[];
}

export interface LocalSupportTicket {
  id: number;
  order_id: number;
  user_id: string;
  issue_type: string;
  details: string;
  proposed_refund: number;
  status: string;
  created_at: string;
}

interface LocalDb {
  stores: (Store & { lat: number; lng: number; radius_m: number })[];
  riders: { id: number; name: string; rating: number }[];
  categories: LocalCategory[];
  products: LocalProduct[];
  variants: LocalVariant[];
  inventory: LocalInventory[];
  addresses: LocalAddress[];
  sessions: Map<string, LocalPaymentSession>;
  orders: LocalOrder[];
  tickets: LocalSupportTicket[];
  nextId: number;
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function buildSeedDb(): LocalDb {
  const stores = STORES.map((s, idx) => ({
    id: idx + 1,
    name: s.name,
    type: s.type as Store["type"],
    prep_minutes: s.prep,
    stress_level: s.stress,
    is_disrupted: false,
    distance_m: 1200,
    lat: s.lat,
    lng: s.lng,
    radius_m: s.radiusM,
  }));

  const riders = RIDERS.map((name, idx) => ({
    id: idx + 1,
    name,
    rating: Number((4.6 + ((idx % 4) * 0.1)).toFixed(1)),
  }));

  const categories: LocalCategory[] = [];
  const products: LocalProduct[] = [];
  const variants: LocalVariant[] = [];
  const inventory: LocalInventory[] = [];

  let catId = 1;
  let prodId = 1;
  let varId = 1;

  CATALOG.forEach((topCat, topIdx) => {
    const parentId = catId++;
    categories.push({
      id: parentId,
      parent_id: null,
      name: topCat.name,
      slug: slugify(topCat.name),
      emoji: topCat.emoji,
      sort: topIdx + 1,
    });

    topCat.subs.forEach((sub, subIdx) => {
      const subId = catId++;
      categories.push({
        id: subId,
        parent_id: parentId,
        name: sub.name,
        slug: slugify(sub.name),
        emoji: sub.emoji,
        sort: subIdx + 1,
      });

      sub.items.forEach((raw) => {
        const [name, brand, specs, tags] = raw.split("|").map((s) => s.trim());
        const id = prodId++;
        const rating = Number((3.8 + ((id * 7) % 10) * 0.1).toFixed(1));
        const reviewCount = 120 + ((id * 83) % 2400);
        const trusted = id % 3 !== 0;

        products.push({
          id,
          name,
          brand,
          description: `${name} by ${brand}. Factory-direct lowest price with Free Delivery, Cash on Delivery (COD), and 7-day easy returns on Shopying.`,
          attributes: {
            Supplier: brand,
            Category: sub.name,
            Delivery: "Free Delivery (No Min. Order)",
            "Return Policy": "7 Days Easy Return & Refund",
            "Payment Options": "COD, UPI, Card, Netbanking",
          },
          emoji: sub.emoji,
          category_id: subId,
          tags: `${tags ?? ""} ${brand} ${sub.name} ${topCat.name}`.toLowerCase(),
          rating,
          reviewCount,
          supplier: brand,
          trusted,
        });

        for (const pair of specs.split(",")) {
          const [unitLabel, mrpStr] = pair.split(":").map((s) => s.trim());
          const mrp = Number(mrpStr);
          const vId = varId++;
          variants.push({ id: vId, product_id: id, unit_label: unitLabel, mrp });

          // Wholesale Shopying price: 22% to 45% off MRP
          const discountPct = 0.22 + ((id + vId) % 24) * 0.01;
          const salePrice = Math.max(49, Math.round(mrp * (1 - discountPct)));
          for (const st of stores) {
            // Keep 95%+ in stock with occasional out-of-stock/low-stock items for realism
            const stock = (vId + st.id) % 23 === 0 ? 0 : 12 + ((vId * 5 + st.id) % 28);
            inventory.push({
              store_id: st.id,
              variant_id: vId,
              price: salePrice,
              stock,
              max_per_order: 6,
            });
          }
        }
      });
    });
  });

  return {
    stores,
    riders,
    categories,
    products,
    variants,
    inventory,
    addresses: [],
    sessions: new Map(),
    orders: [],
    tickets: [],
    nextId: 1001,
  };
}

const g = globalThis as unknown as { __shopyingLocalDb?: LocalDb };
function db(): LocalDb {
  if (!g.__shopyingLocalDb) g.__shopyingLocalDb = buildSeedDb();
  return g.__shopyingLocalDb;
}

function haversineM(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function toCard(inv: LocalInventory): ProductCard | null {
  const d = db();
  const v = d.variants.find((x) => x.id === inv.variant_id);
  if (!v) return null;
  const p = d.products.find((x) => x.id === v.product_id);
  if (!p) return null;
  return {
    productId: p.id,
    variantId: v.id,
    name: p.name,
    brand: p.brand,
    unit: v.unit_label,
    emoji: p.emoji,
    price: inv.price,
    mrp: v.mrp,
    stock: inv.stock,
    maxPerOrder: inv.max_per_order,
    categoryId: p.category_id,
    rating: p.rating,
    reviewCount: p.reviewCount,
    supplier: p.supplier,
    freeDelivery: true,
    trusted: p.trusted,
    codAvailable: true,
  };
}

function onePerProduct(cards: ProductCard[]): ProductCard[] {
  const best = new Map<number, ProductCard>();
  for (const c of cards) {
    const cur = best.get(c.productId);
    const better = !cur || (c.stock > 0 && cur.stock <= 0) || ((c.stock > 0) === (cur.stock > 0) && c.price < cur.price);
    if (better) best.set(c.productId, c);
  }
  return [...best.values()];
}

export function localDefaultLocation() {
  const s = db().stores[0];
  return {
    label: "Bengaluru · 560001",
    lat: s.lat,
    lng: s.lng,
    storeId: s.id,
    etaMinutes: estimateEta(s.prep_minutes, s.stress_level, 1200),
    addressId: null,
  };
}

export function localResolveLocation(lat: number, lng: number) {
  const stores: Store[] = db()
    .stores.map((s) => ({
      id: s.id,
      name: s.name,
      type: s.type,
      prep_minutes: s.prep_minutes,
      stress_level: s.stress_level,
      is_disrupted: s.is_disrupted,
      distance_m: haversineM(lat, lng, s.lat, s.lng),
    }))
    .sort((a, b) => a.distance_m - b.distance_m);
  const primary = stores.find((s) => s.type === "express" && !s.is_disrupted) ?? stores[0] ?? null;
  return {
    serviceable: !!primary,
    stores,
    store: primary,
    etaMinutes: primary ? estimateEta(primary.prep_minutes, primary.stress_level, primary.distance_m) : null,
  };
}

export function localGetStore(storeId: number) {
  return db().stores.find((s) => s.id === storeId) ?? null;
}

export function localGetCategories() {
  const all = db().categories;
  const children = new Map<number, LocalCategory[]>();
  for (const c of all) {
    if (c.parent_id) children.set(c.parent_id, [...(children.get(c.parent_id) ?? []), c]);
  }
  return { top: all.filter((c) => !c.parent_id), children };
}

export function localCardsForProducts(storeId: number, productIds: number[]): ProductCard[] {
  if (productIds.length === 0) return [];
  const wanted = new Set(productIds);
  const d = db();
  const variantById = new Map(d.variants.map((v) => [v.id, v]));
  const raw: ProductCard[] = [];
  for (const inv of d.inventory) {
    if (inv.store_id !== storeId) continue;
    const v = variantById.get(inv.variant_id);
    if (!v || !wanted.has(v.product_id)) continue;
    const card = toCard(inv);
    if (card) raw.push(card);
  }
  const cards = onePerProduct(raw);
  const order = new Map(productIds.map((id, i) => [id, i]));
  return cards.sort((a, b) => (order.get(a.productId) ?? 0) - (order.get(b.productId) ?? 0));
}

export function localCategoryProducts(storeId: number, categoryId: number): ProductCard[] {
  const d = db();
  const prodIds = new Set(d.products.filter((p) => p.category_id === categoryId).map((p) => p.id));
  const variantById = new Map(d.variants.map((v) => [v.id, v]));
  const raw: ProductCard[] = [];
  for (const inv of d.inventory) {
    if (inv.store_id !== storeId) continue;
    const v = variantById.get(inv.variant_id);
    if (!v || !prodIds.has(v.product_id)) continue;
    const card = toCard(inv);
    if (card) raw.push(card);
  }
  return onePerProduct(raw).sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || a.name.localeCompare(b.name));
}

export function localRailProducts(storeId: number, categoryIds: number[], limit = 12): ProductCard[] {
  const wantedCats = new Set(categoryIds);
  const d = db();
  const prodIds = new Set(d.products.filter((p) => wantedCats.has(p.category_id)).map((p) => p.id));
  const variantById = new Map(d.variants.map((v) => [v.id, v]));
  const raw: ProductCard[] = [];
  for (const inv of d.inventory) {
    if (inv.store_id !== storeId || inv.stock <= 0) continue;
    const v = variantById.get(inv.variant_id);
    if (!v || !prodIds.has(v.product_id)) continue;
    const card = toCard(inv);
    if (card) raw.push(card);
  }
  return onePerProduct(raw).slice(0, limit);
}

export function localGetProduct(storeId: number | null, productId: number) {
  const d = db();
  const product = d.products.find((p) => p.id === productId);
  if (!product) return null;
  const prodVariants = d.variants.filter((v) => v.product_id === productId);
  let variants: ProductCard[] = [];
  if (storeId) {
    variants = d.inventory
      .filter((inv) => inv.store_id === storeId && prodVariants.some((v) => v.id === inv.variant_id))
      .map(toCard)
      .filter((c): c is ProductCard => c !== null)
      .sort((a, b) => a.price - b.price);
  }
  const cat = d.categories.find((c) => c.id === product.category_id) ?? null;
  return {
    product: {
      ...product,
      variants: prodVariants.map((v) => ({ id: v.id, unit_label: v.unit_label, mrp: v.mrp })),
    },
    variants,
    category: cat,
  };
}

export function localKeywordSearch(storeId: number, q: string, offset = 0, limit = 24) {
  const d = db();
  const clean = q.toLowerCase().trim();
  const underMatch = clean.match(/(?:under|below|less than|<=?)\s*(?:rs\.?|₹)?\s*(\d+)/i);
  const maxPrice = underMatch ? Number(underMatch[1]) : null;
  const stripped = clean
    .replace(/(?:under|below|less than|<=?)\s*(?:rs\.?|₹)?\s*\d+/gi, " ")
    .replace(/\b(for|with|and|or|best|cheap|affordable|show|me|find|buy|need|want|items?|products?)\b/gi, " ")
    .trim();
  const tokens = stripped.split(/\s+/).filter((t) => t.length >= 2);

  const scored: { productId: number; score: number }[] = [];
  for (const p of d.products) {
    const haystack = `${p.name} ${p.brand} ${p.tags}`.toLowerCase();
    let score = 0;
    if (tokens.length === 0 && maxPrice != null) score = 1;
    for (const tok of tokens) {
      if (p.name.toLowerCase().includes(tok)) score += 3;
      else if (haystack.includes(tok)) score += 1.5;
    }
    if (score > 0) scored.push({ productId: p.id, score });
  }
  scored.sort((a, b) => b.score - a.score);
  let cards = localCardsForProducts(storeId, scored.map((s) => s.productId));
  if (maxPrice != null) cards = cards.filter((c) => c.price <= maxPrice);
  const page = cards.slice(offset, offset + limit);
  return { cards: page, nextOffset: cards.length > offset + limit ? offset + limit : null };
}

export function localSuggest(q: string): string[] {
  const term = q.toLowerCase().trim();
  if (!term) return [];
  return db()
    .products.filter((p) => p.name.toLowerCase().includes(term) || p.tags.includes(term))
    .slice(0, 6)
    .map((p) => p.name);
}

export function localStockFor(storeId: number, variantIds: number[]): Map<number, StockInfo> {
  const map = new Map<number, StockInfo>();
  if (variantIds.length === 0) return map;
  const wanted = new Set(variantIds);
  for (const inv of db().inventory) {
    if (inv.store_id !== storeId || !wanted.has(inv.variant_id)) continue;
    const c = toCard(inv);
    if (!c) continue;
    map.set(c.variantId, {
      variantId: c.variantId,
      productId: c.productId,
      name: c.name,
      unit: c.unit,
      emoji: c.emoji,
      price: c.price,
      mrp: c.mrp,
      stock: c.stock,
      maxPerOrder: c.maxPerOrder,
    });
  }
  return map;
}

export function localPriceCartAt(storeId: number, lines: CartLine[], opts: { tip?: number; donate?: boolean } = {}) {
  const store = localGetStore(storeId);
  const stock = localStockFor(storeId, lines.map((l) => l.variantId));
  const { bill, outcomes, dropped } = priceCart({
    lines,
    stock,
    rules: DEFAULT_RULES,
    stressLevel: store?.stress_level ?? 0,
    tip: opts.tip,
    donate: opts.donate,
  });
  return { storeId, bill, outcomes, dropped };
}

export function localFindSubstitutes(storeId: number, variantId: number) {
  const d = db();
  const v = d.variants.find((x) => x.id === variantId);
  if (!v) return [];
  const p = d.products.find((x) => x.id === v.product_id);
  if (!p) return [];
  const sameCat = localCategoryProducts(storeId, p.category_id).filter((c) => c.productId !== p.id && c.stock > 0);
  return sameCat.slice(0, 3).map((c) => ({ card: c, reason: "Similar style & lowest price" }));
}

export function localGetAddresses(userId: string) {
  const d = db();
  const existing = d.addresses.filter((a) => a.user_id === userId);
  if (existing.length === 0) {
    const def: LocalAddress = {
      id: d.nextId++,
      user_id: userId,
      label: "Home",
      line1: "42, 100 Feet Road, Indiranagar",
      area: "Bengaluru · 560001",
      lat: 12.9716,
      lng: 77.5946,
    };
    d.addresses.push(def);
    return [def];
  }
  return existing;
}

export function localAddAddress(userId: string, body: Omit<LocalAddress, "id" | "user_id">) {
  const d = db();
  const addr: LocalAddress = { id: d.nextId++, user_id: userId, ...body };
  d.addresses.unshift(addr);
  return addr;
}

export function localDeleteAddress(userId: string, id: number) {
  const d = db();
  d.addresses = d.addresses.filter((a) => !(a.id === id && a.user_id === userId));
}

export function localCreatePaymentSession(userId: string, addressId: number, lines: CartLine[], opts: { tip?: number; donate?: boolean }) {
  const d = db();
  const addr = localGetAddresses(userId).find((a) => a.id === addressId);
  if (!addr) return { error: "bad_address" as const };
  const loc = localResolveLocation(addr.lat, addr.lng);
  if (!loc.store) return { error: "not_serviceable" as const };
  const priced = localPriceCartAt(loc.store.id, lines, opts);
  if (priced.bill.lines.length === 0) return { error: "cart_empty" as const, priced };
  if (priced.dropped.length > 0 || priced.outcomes.some((o) => o.status === "capped")) {
    return { error: "cart_changed" as const, priced };
  }
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 15 * 60_000).toISOString();
  d.sessions.set(sessionId, {
    id: sessionId,
    user_id: userId,
    store_id: loc.store.id,
    address_id: addressId,
    lines: priced.bill.lines.map((l) => ({ variant_id: l.variantId, qty: l.qty })),
    bill: priced.bill,
    amount: priced.bill.grandTotal,
    status: "open",
    expires_at: expiresAt,
  });
  return { ok: true as const, sessionId, amount: priced.bill.grandTotal, expiresAt, bill: priced.bill, etaMinutes: loc.etaMinutes };
}

export function localPayAndPlaceOrder(userId: string, sessionId: string, paymentMode: string, stageSeconds: number) {
  const d = db();
  const s = d.sessions.get(sessionId);
  if (!s || s.user_id !== userId || s.status !== "open" || new Date(s.expires_at) < new Date()) {
    return null;
  }
  const addr = localGetAddresses(userId).find((a) => a.id === s.address_id);
  const store = localGetStore(s.store_id);
  const rider = d.riders[Math.floor(Math.random() * d.riders.length)];
  const orderId = d.nextId++;
  const now = new Date().toISOString();
  const order: LocalOrder = {
    id: orderId,
    user_id: userId,
    store_id: s.store_id,
    address_snapshot: addr
      ? { label: addr.label, line1: addr.line1, area: addr.area, lat: addr.lat, lng: addr.lng }
      : { label: "Home", line1: "Indiranagar", area: "Bengaluru", lat: 12.9716, lng: 77.5946 },
    bill: s.bill,
    payment_mode: paymentMode,
    status: "placed",
    rider_id: rider.id,
    eta_minutes: Math.max(8, (store?.prep_minutes ?? 4) + 8),
    placed_at: now,
    delivered_at: null,
    lines: s.bill.lines.map((l) => ({
      variant_id: l.variantId,
      name: l.name,
      unit_label: l.unit,
      emoji: l.emoji,
      qty: l.qty,
      unit_price: l.unitPrice,
      mrp: l.mrp,
    })),
    events: [{ status: "placed", at: now, note: paymentMode === "COD" ? "Cash on Delivery confirmed" : `Paid via ${paymentMode}` }],
  };
  d.orders.unshift(order);
  s.status = "paid";
  for (const l of s.bill.lines) {
    const inv = d.inventory.find((i) => i.store_id === s.store_id && i.variant_id === l.variantId);
    if (inv) inv.stock = Math.max(0, inv.stock - l.qty);
  }
  void stageSeconds;
  return { orderId };
}

export function localGetOrder(userId: string, orderId: number, stageSeconds: number) {
  const d = db();
  const o = d.orders.find((x) => x.id === orderId && x.user_id === userId);
  if (!o) return null;

  let status = o.status;
  let refreshAfterMs: number | null = null;
  let minutesLeft = 0;
  if (status !== "cancelled") {
    const sim = simulateStatus(new Date(o.placed_at), new Date(), stageSeconds);
    refreshAfterMs = sim.refreshAfterMs;
    minutesLeft = sim.minutesLeft;
    if (STAGES.indexOf(sim.status) > STAGES.indexOf(status)) {
      const newStages = STAGES.slice(STAGES.indexOf(status) + 1, sim.stageIndex + 1);
      const placed = new Date(o.placed_at).getTime();
      for (const st of newStages) {
        o.events.push({
          status: st,
          at: new Date(placed + STAGES.indexOf(st) * stageSeconds * 1000).toISOString(),
          note: null,
        });
      }
      status = sim.status;
      o.status = status;
      if (status === "delivered") o.delivered_at = new Date().toISOString();
    }
  }
  const rider = d.riders.find((r) => r.id === o.rider_id) ?? null;
  const store = d.stores.find((s) => s.id === o.store_id) ?? null;
  return {
    id: o.id,
    status,
    statusText: STAGE_TEXT[status],
    placedAt: o.placed_at,
    deliveredAt: o.delivered_at,
    bill: o.bill,
    paymentMode: o.payment_mode,
    address: o.address_snapshot,
    storeName: store?.name ?? "",
    rider: rider ? { name: rider.name, rating: rider.rating } : null,
    lines: o.lines,
    events: [...o.events].sort((a, b) => a.at.localeCompare(b.at)),
    refreshAfterMs,
    minutesLeft,
  };
}

export function localListOrders(userId: string, limit = 20) {
  return db()
    .orders.filter((o) => o.user_id === userId)
    .slice(0, limit)
    .map((o) => ({
      id: o.id,
      status: o.status,
      placedAt: o.placed_at,
      total: o.bill.grandTotal,
      items: o.lines.map((l) => ({ name: l.name, emoji: l.emoji, qty: l.qty })),
    }));
}

export function localCancelOrder(userId: string, orderId: number, stageSeconds: number) {
  const o = localGetOrder(userId, orderId, stageSeconds);
  if (!o) return { ok: false, reason: "not_found" as const };
  if (o.status !== "placed" && o.status !== "confirmed") return { ok: false, reason: "too_late" as const };
  const raw = db().orders.find((x) => x.id === orderId && x.user_id === userId);
  if (raw) {
    raw.status = "cancelled";
    raw.events.push({ status: "cancelled", at: new Date().toISOString(), note: "Cancelled by customer" });
  }
  return { ok: true as const };
}

export function localCreateSupportTicket(userId: string, orderId: number, issueType: string, details: string, proposedRefund: number, status: string) {
  const d = db();
  const ticket: LocalSupportTicket = {
    id: d.nextId++,
    order_id: orderId,
    user_id: userId,
    issue_type: issueType,
    details,
    proposed_refund: proposedRefund,
    status,
    created_at: new Date().toISOString(),
  };
  d.tickets.push(ticket);
  return ticket;
}

export function localHealth() {
  const d = db();
  return { ok: true, mode: "local", stores: d.stores.length, products: d.products.length, withEmbeddings: 0 };
}
