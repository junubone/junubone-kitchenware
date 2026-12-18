import { describe, expect, it } from "vitest";
import { formatMoney, getSavings, type ProductVariant } from "@/lib/shopify";

const skilletVariant: ProductVariant = {
  id: "gid://shopify/ProductVariant/test",
  title: "Default Title",
  price: { amount: "49.00", currencyCode: "USD" },
  compareAtPrice: { amount: "59.00", currencyCode: "USD" },
  availableForSale: true,
  selectedOptions: [],
};

describe("Junubone pricing", () => {
  it("formats the skillet price as 49.00 USD", () => {
    expect(formatMoney(skilletVariant.price.amount, skilletVariant.price.currencyCode)).toBe("$49.00");
  });

  it("shows exactly 10 dollars savings from the skillet's 59 dollar compare-at price", () => {
    expect(getSavings(skilletVariant)).toBe(10);
  });

  it("never displays negative savings", () => {
    expect(getSavings({ ...skilletVariant, compareAtPrice: { amount: "40.00", currencyCode: "USD" } })).toBe(0);
  });
});
