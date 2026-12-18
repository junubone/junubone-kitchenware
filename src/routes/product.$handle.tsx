import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, Loader2, Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMoney, getProductImage, getSavings, productQueryOptions } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";

export const Route = createFileRoute("/product/$handle")({
  loader: async ({ params, context }) => {
    const product = await context.queryClient.ensureQueryData(productQueryOptions(params.handle));
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) => {
    const product = loaderData?.node;
    const image = product?.images.edges[0]?.node.url;
    const title = product ? `${product.title} | Junubone` : "Product unavailable | Junubone";
    const description = product?.description || "This Junubone product is currently unavailable.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(image
          ? [
              { property: "og:image", content: image },
              { name: "twitter:image", content: image },
            ]
          : []),
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { handle } = Route.useParams();
  const { data: product } = useSuspenseQuery(productQueryOptions(handle));
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  if (!product) throw notFound();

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
        quantity,
        selectedOptions: variant.selectedOptions,
      });
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="store-container py-8 sm:py-12 lg:py-16">
      <Link to="/" hash="shop" className="inline-flex items-center gap-2 text-sm font-bold hover:underline">
        <ArrowLeft className="size-4" /> Back to bestsellers
      </Link>
      <div className="mt-8 grid overflow-hidden border border-foreground/15 bg-card lg:grid-cols-2">
        <div className="relative bg-secondary">
          {savings > 0 && variant && (
            <span className="absolute left-5 top-5 z-10 bg-primary px-4 py-2 text-xs font-bold uppercase tracking-wide text-primary-foreground">
              Save {formatMoney(savings, variant.price.currencyCode)}
            </span>
          )}
          {image ? (
            <img src={image.url} alt={image.altText ?? product.node.title} className="aspect-square size-full object-cover" />
          ) : (
            <div className="flex aspect-square items-center justify-center text-muted-foreground">Photo coming soon</div>
          )}
        </div>
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Junubone / {product.node.productType}
          </p>
          <h1 className="mt-4 font-display text-4xl uppercase leading-[0.95] tracking-[-0.04em] sm:text-5xl">
            {product.node.title}
          </h1>
          {variant && (
            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-black">{formatMoney(variant.price.amount, variant.price.currencyCode)}</span>
              {variant.compareAtPrice && savings > 0 && (
                <>
                  <span className="text-lg text-muted-foreground line-through">
                    {formatMoney(variant.compareAtPrice.amount, variant.compareAtPrice.currencyCode)}
                  </span>
                  <span className="bg-secondary px-2 py-1 text-xs font-bold text-secondary-foreground">
                    You save {formatMoney(savings, variant.price.currencyCode)}
                  </span>
                </>
              )}
            </div>
          )}
          <p className="mt-6 text-base leading-relaxed text-muted-foreground">{product.node.description}</p>
          <div className="mt-7 space-y-3 border-y border-foreground/15 py-6 text-sm">
            <p className="flex items-center gap-3"><Check className="size-4 text-foreground" /> Selected for everyday durability</p>
            <p className="flex items-center gap-3"><Truck className="size-4 text-foreground" /> Delivery available across Juba</p>
            <p className="flex items-center gap-3"><ShoppingBag className="size-4 text-foreground" /> Secure checkout with clear local pricing</p>
          </div>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <div className="flex h-13 items-center justify-between border border-foreground/20 sm:w-36">
              <button
                type="button"
                className="flex h-full w-12 items-center justify-center hover:bg-secondary"
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                aria-label="Decrease quantity"
              >
                <Minus className="size-4" />
              </button>
              <span className="font-bold" aria-live="polite">{quantity}</span>
              <button
                type="button"
                className="flex h-full w-12 items-center justify-center hover:bg-secondary"
                onClick={() => setQuantity((value) => value + 1)}
                aria-label="Increase quantity"
              >
                <Plus className="size-4" />
              </button>
            </div>
            <Button
              className="h-13 flex-1 rounded-none text-base font-bold"
              onClick={handleAdd}
              disabled={!variant?.availableForSale || isAdding}
            >
              {isAdding ? <Loader2 className="animate-spin" /> : <ShoppingBag />}
              {!variant?.availableForSale ? "Unavailable" : isAdding ? "Adding…" : "Add to cart"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
