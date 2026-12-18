import { describe, expect, it } from "vitest";
import { getWhatsAppOrderUrl } from "@/lib/whatsapp";
import type { CartItem } from "@/stores/cartStore";

describe("Junubone WhatsApp orders", () => {
  it("routes order assistance to the customer's +211918509971 number", () => {
    expect(new URL(getWhatsAppOrderUrl()).pathname).toBe("/211918509971");
  });

  it("includes quantities, accurate USD totals and the real Shopify checkout", () => {
    const item: CartItem = {
      lineId: "line-1", variantId: "variant-1", variantTitle: "Default Title",
      quantity: 2, price: { amount: "49.00", currencyCode: "USD" }, selectedOptions: [],
      product: { node: {
        id: "product-1", title: "Cast Iron Skillet", description: "", handle: "skillet",
        productType: "Cookware", tags: [], priceRange: { minVariantPrice: { amount: "49.00", currencyCode: "USD" } },
        images: { edges: [] }, variants: { edges: [] }, options: [],
      } },
    };
    const checkout = "https://junubone.myshopify.com/checkouts/real-cart";
    const text = new URL(getWhatsAppOrderUrl([item], checkout)).searchParams.get("text");
    expect(text).toContain("2 × Cast Iron Skillet — $98.00");
    expect(text).toContain(`Shopify checkout: ${checkout}`);
  });
});