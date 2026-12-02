import { describe, expect, it } from "vitest";
import { DEFAULT_RULES, estimateEta, priceCart, type StockInfo } from "./pricing";
import type { PricingRules } from "./types";

const item = (variantId: number, price: number, stock = 10, mrp = price + 50): StockInfo => ({
  variantId,
  productId: variantId,
  name: `Item ${variantId}`,
  unit: "M",
  emoji: "👗",
  price,
  mrp,
  stock,
  maxPerOrder: 6,
});
const stock = (...items: StockInfo[]) => new Map(items.map((i) => [i.variantId, i]));

const customFeeRules: PricingRules = {
  delivery: { fee: 35, freeAbove: 149 },
  handling: { fee: 13 },
  smallCart: { fee: 25, below: 99 },
  surge: { byStress: [0, 10, 20, 30], waivedAbove: 499 },
  tips: [20, 30, 50],
  donation: 1,
};

describe("priceCart", () => {
  it("applies Shopying zero-minimum Free Delivery with zero hidden fees by default", () => {
    const { bill } = priceCart({
      lines: [{ variantId: 1, qty: 1 }],
      stock: stock(item(1, 249, 10, 499)),
      rules: DEFAULT_RULES,
      stressLevel: 2,
    });
    expect(bill.itemsTotal).toBe(249);
    expect(bill.deliveryFee).toBe(0);
    expect(bill.deliveryFeeWaived).toBe(true);
    expect(bill.handlingFee).toBe(0);
    expect(bill.smallCartFee).toBe(0);
    expect(bill.surgeFee).toBe(0);
    expect(bill.grandTotal).toBe(249);
    expect(bill.savings).toBe(250);
  });

  it("supports custom fee rules when configured", () => {
    const { bill } = priceCart({
      lines: [{ variantId: 1, qty: 1 }],
      stock: stock(item(1, 59, 10, 62)),
      rules: customFeeRules,
      stressLevel: 0,
    });
    expect(bill.deliveryFee).toBe(35);
    expect(bill.handlingFee).toBe(13);
    expect(bill.smallCartFee).toBe(25);
    expect(bill.grandTotal).toBe(132);
    expect(bill.savings).toBe(3);
  });

  it("drops unavailable items and caps quantity to stock / per-order limit", () => {
    const res = priceCart({
      lines: [{ variantId: 1, qty: 9 }, { variantId: 2, qty: 1 }, { variantId: 3, qty: 1 }],
      stock: stock(item(1, 199, 20), item(2, 199, 0)),
      rules: DEFAULT_RULES,
      stressLevel: 0,
    });
    expect(res.bill.lines).toHaveLength(1);
    expect(res.bill.lines[0].qty).toBe(6);
    expect(res.dropped.sort()).toEqual([2, 3]);
    expect(res.outcomes).toContainEqual({ variantId: 1, status: "capped", grantedQty: 6 });
  });

  it("charges nothing for an empty cart", () => {
    const { bill } = priceCart({ lines: [], stock: new Map(), rules: DEFAULT_RULES, stressLevel: 3, tip: 20, donate: true });
    expect(bill.grandTotal).toBe(0);
  });

  it("adds tip and donation when selected", () => {
    const { bill } = priceCart({ lines: [{ variantId: 1, qty: 1 }], stock: stock(item(1, 300)), rules: DEFAULT_RULES, stressLevel: 0, tip: 20, donate: true });
    expect(bill.grandTotal).toBe(300 + 20 + 1);
  });
});

describe("estimateEta", () => {
  it("never promises less than 8 minutes", () => expect(estimateEta(1, 0, 0)).toBe(8));
  it("grows with distance and stress", () => expect(estimateEta(4, 2, 3000)).toBe(4 + 4 + 12 + 2));
});
