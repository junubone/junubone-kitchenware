import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Loader2, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatMoney, getProductImage } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { getWhatsAppOrderUrl } from "@/lib/whatsapp";

export function CartDrawer() {
  const {
    items,
    isLoading,
    isSyncing,
    isCartOpen,
    setCartOpen,
    updateQuantity,
    removeItem,
    getCheckoutUrl,
    syncCart,
  } = useCartStore();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + Number.parseFloat(item.price.amount) * item.quantity, 0);
  const currencyCode = items[0]?.price.currencyCode ?? "USD";

  useEffect(() => {
    if (isCartOpen) void syncCart();
  }, [isCartOpen, syncCart]);

  const handleCheckout = () => {
    const checkoutUrl = getCheckoutUrl();
    if (!checkoutUrl) return;
    window.open(checkoutUrl, "_blank", "noopener,noreferrer");
    setCartOpen(false);
  };

  return (
    <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
      <SheetContent className="flex h-full w-full flex-col gap-0 bg-background p-0 sm:max-w-md">
        <SheetHeader className="border-b border-foreground/15 p-6 pr-12 text-left">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">Your selection</p>
          <SheetTitle className="font-display text-3xl uppercase">Your cart</SheetTitle>
          <SheetDescription>
            {totalItems === 0 ? "Your next kitchen essential starts here." : `${totalItems} item${totalItems === 1 ? "" : "s"}, ready for checkout.`}
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="mb-6 flex size-20 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <ShoppingBag className="size-8" />
            </span>
            <h3 className="font-display text-2xl uppercase">Your cart is empty</h3>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Discover dependable tools for better everyday cooking.
            </p>
            <Button asChild className="mt-6 h-11 rounded-none px-6">
              <Link to="/" hash="shop" onClick={() => setCartOpen(false)}>
                Shop bestsellers <ArrowRight />
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="border-b border-foreground/10 bg-secondary px-6 py-3 text-sm font-semibold text-secondary-foreground">
              Excellent choice — your kitchen upgrade is taking shape.
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-6">
              {items.map((item) => {
                const image = getProductImage(item.product);
                return (
                  <div key={item.variantId} className="flex gap-4 border-b border-foreground/10 py-5 last:border-0">
                    <div className="size-24 shrink-0 overflow-hidden bg-secondary">
                      {image && <img src={image.url} alt={image.altText ?? item.product.node.title} className="size-full object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-bold leading-tight">{item.product.node.title}</h4>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {formatMoney(item.price.amount, item.price.currencyCode)}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="p-1 text-muted-foreground transition-colors hover:text-destructive"
                          onClick={() => void removeItem(item.variantId)}
                          disabled={isLoading}
                          aria-label={`Remove ${item.product.node.title}`}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                      <div className="mt-4 inline-flex h-9 items-center border border-foreground/20">
                        <button
                          type="button"
                          className="flex h-full w-9 items-center justify-center hover:bg-secondary"
                          onClick={() => void updateQuantity(item.variantId, item.quantity - 1)}
                          disabled={isLoading}
                          aria-label={`Decrease ${item.product.node.title} quantity`}
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          className="flex h-full w-9 items-center justify-center hover:bg-secondary"
                          onClick={() => void updateQuantity(item.variantId, item.quantity + 1)}
                          disabled={isLoading}
                          aria-label={`Increase ${item.product.node.title} quantity`}
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-foreground/15 bg-card p-6">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Subtotal</p>
                  <p className="mt-1 text-xs text-muted-foreground">Delivery is confirmed at checkout.</p>
                </div>
                <p className="text-2xl font-black">{formatMoney(totalPrice, currencyCode)}</p>
              </div>
              <Button
                className="mt-5 h-13 w-full rounded-none text-base font-bold"
                onClick={handleCheckout}
                disabled={isLoading || isSyncing}
              >
                {isLoading || isSyncing ? <Loader2 className="animate-spin" /> : <ArrowRight />}
                Secure checkout
              </Button>
              <Button asChild variant="outline" className="mt-3 h-11 w-full rounded-none" disabled={isLoading || isSyncing}>
                <a href={getWhatsAppOrderUrl(items, getCheckoutUrl())} target="_blank" rel="noopener noreferrer">
                  <MessageCircle /> Order assistance on WhatsApp
                </a>
              </Button>
              <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] font-semibold text-muted-foreground">
                <span className="flex items-center gap-1.5"><Check className="size-3.5 text-foreground" /> Secure Shopify checkout</span>
                <span className="flex items-center gap-1.5"><Check className="size-3.5 text-foreground" /> Juba delivery</span>
                <span className="flex items-center gap-1.5"><Check className="size-3.5 text-foreground" /> Clear local pricing</span>
                <span className="flex items-center gap-1.5"><Check className="size-3.5 text-foreground" /> Quality guarantee</span>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
