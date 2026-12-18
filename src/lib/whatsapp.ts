import { formatMoney } from "@/lib/shopify";
import type { CartItem } from "@/stores/cartStore";

export const WHATSAPP_NUMBER = "+211918509971";

export function getWhatsAppOrderUrl(items: CartItem[] = [], checkoutUrl: string | null = null) {
  const message = items.length
    ? [
        "Hello Junubone, I’d like help completing my order:",
        ...items.map((item) => `${item.quantity} × ${item.product.node.title} — ${formatMoney(Number(item.price.amount) * item.quantity, item.price.currencyCode)}`),
        ...(checkoutUrl ? [`Shopify checkout: ${checkoutUrl}`] : []),
        "Please confirm delivery to Juba and payment details.",
      ].join("\n")
    : "Hello Junubone, I’d like help with an order and delivery to Juba.";
  return `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}