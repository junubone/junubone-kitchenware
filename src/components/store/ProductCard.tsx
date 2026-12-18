import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMoney, getProductImage, getSavings, type ShopifyProduct } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";

export function ProductCard({ product }: { product: ShopifyProduct }) {
  const [isAdding, setIsAdding] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  const variant = product.node.variants.edges[0]?.node;
  const image = getProductImage(product);
  const savings = variant ? getSavings(variant) : 0;

  const handleAdd = async () => {
    if (!variant) return;
    setIsAdding(true);
    try {
      await addItem({
        product,
        variantId: variant.id,
        variantTitle: variant.title,
        price: variant.price,
        quantity: 1,
        selectedOptions: variant.selectedOptions,
      });
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <article className="group flex h-full flex-col border border-foreground/15 bg-card transition-transform duration-300 hover:-translate-y-1">
      <Link
        to="/product/$handle"
        params={{ handle: product.node.handle }}
        className="relative block overflow-hidden border-b border-foreground/15 bg-secondary"
        aria-label={`View ${product.node.title}`}
      >
        {savings > 0 && variant && (
          <span className="absolute left-3 top-3 z-10 bg-primary px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-primary-foreground">
            Save {formatMoney(savings, variant.price.currencyCode)}
          </span>
        )}
        <span className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full bg-background text-foreground opacity-0 transition-opacity group-hover:opacity-100">
          <ArrowUpRight className="size-4" />
        </span>
        {image ? (
          <img
            src={image.url}
            alt={image.altText ?? product.node.title}
            className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex aspect-square items-center justify-center text-sm text-muted-foreground">Photo coming soon</div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
          {product.node.productType || "Kitchenware"}
        </p>
        <Link to="/product/$handle" params={{ handle: product.node.handle }} className="hover:underline">
          <h3 className="text-lg font-bold leading-tight">{product.node.title}</h3>
        </Link>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{product.node.description}</p>
        {variant && (
          <div className="mt-4 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-xl font-black">{formatMoney(variant.price.amount, variant.price.currencyCode)}</span>
            {variant.compareAtPrice && savings > 0 && (
              <span className="text-sm text-muted-foreground line-through">
                {formatMoney(variant.compareAtPrice.amount, variant.compareAtPrice.currencyCode)}
              </span>
            )}
          </div>
        )}
        <Button
          className="mt-5 h-11 w-full rounded-none bg-foreground text-background hover:bg-foreground/85"
          onClick={handleAdd}
          disabled={!variant?.availableForSale || isAdding}
        >
          {isAdding ? <Loader2 className="animate-spin" /> : <Plus />}
          {!variant?.availableForSale ? "Unavailable" : isAdding ? "Adding…" : "Add to cart"}
        </Button>
      </div>
    </article>
  );
}
