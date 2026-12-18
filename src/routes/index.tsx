import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowRight, BadgeCheck, ChevronDown, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import heroAsset from "@/assets/junubone-hero.png.asset.json";
import { ProductCard } from "@/components/store/ProductCard";
import { Button } from "@/components/ui/button";
import { getProductImage, productsQueryOptions } from "@/lib/shopify";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions),
  head: () => ({
    meta: [
      { title: "Junubone | Bold Kitchenware for Juba Homes" },
      {
        name: "description",
        content:
          "Shop durable cookware, knives, utensils, and prep essentials from Junubone. Clear local pricing and secure checkout for kitchens in Juba, South Sudan.",
      },
      { property: "og:title", content: "Junubone | Bold Kitchenware for Juba Homes" },
      {
        property: "og:description",
        content: "Everyday kitchen essentials, thoughtfully selected for Juba homes. Shop Junubone cookware, knives, utensils, and prep tools.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const benefits = [
  { icon: Truck, title: "Juba delivery", text: "Local delivery, confirmed with your order." },
  { icon: ShieldCheck, title: "Secure checkout", text: "Your payment details stay protected." },
  { icon: BadgeCheck, title: "Quality first", text: "Useful materials and dependable construction." },
  { icon: PackageCheck, title: "Clear value", text: "Straightforward prices and savings." },
];

function Index() {
  const { data: products } = useSuspenseQuery(productsQueryOptions);
  const [activeCategory, setActiveCategory] = useState("All");
  const categories = Array.from(
    new Map(
      products.map((product) => [product.node.productType || "Kitchenware", product] as const),
    ).entries(),
  );
  const visibleProducts =
    activeCategory === "All"
      ? products
      : products.filter((product) => (product.node.productType || "Kitchenware") === activeCategory);

  const chooseCategory = (category: string) => {
    setActiveCategory(category);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <section className="overflow-hidden bg-foreground text-background">
        <div className="store-container grid items-stretch gap-0 lg:min-h-[660px] lg:grid-cols-[0.92fr_1.08fr]">
          <div className="relative z-10 flex flex-col justify-center py-16 pr-0 sm:py-20 lg:py-24 lg:pr-12">
            <div className="mb-7 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-primary">
              <span className="h-px w-10 bg-primary" /> Juba · South Sudan
            </div>
            <h1 className="font-display text-[clamp(3.2rem,7vw,6.7rem)] uppercase leading-[0.88] tracking-[-0.07em]">
              Cook<br />
              <span className="text-primary">bold.</span><br />
              Live well.
            </h1>
            <p className="mt-8 max-w-md text-base leading-relaxed text-background/70 sm:text-lg">
              Hardworking kitchenware for everyday meals and the people you make them for.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild className="h-13 rounded-none px-7 text-base font-bold">
                <Link to="/" hash="shop">Shop bestsellers <ArrowRight /></Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-13 rounded-none border-background/30 bg-transparent px-7 text-base font-bold text-background hover:bg-background hover:text-foreground"
              >
                <Link to="/" hash="collections">Explore collections</Link>
              </Button>
            </div>
            <a href="#collections" className="mt-12 hidden w-fit items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-background/50 lg:flex">
              Discover the collection <ArrowDown className="size-4 text-primary" />
            </a>
          </div>
          <div className="relative min-h-[340px] lg:min-h-full">
            <img
              src={heroAsset.url}
              alt="Black cookware and wooden utensils in a warm yellow kitchen"
              className="absolute inset-0 size-full object-cover"
              fetchPriority="high"
            />
            <div className="absolute bottom-0 left-0 bg-primary px-6 py-5 text-primary-foreground sm:px-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em]">The Junubone standard</p>
              <p className="mt-1 font-display text-xl uppercase">Good tools. Great meals.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-foreground/15 bg-primary" aria-label="Store benefits">
        <div className="store-container grid grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-3 border-b border-r border-foreground/15 px-3 py-5 last:border-r-0 sm:px-5 lg:border-b-0">
              <Icon className="mt-0.5 size-5 shrink-0 text-primary-foreground" />
              <div>
                <h2 className="text-sm font-bold text-primary-foreground">{title}</h2>
                <p className="mt-1 hidden text-xs leading-relaxed text-primary-foreground/70 sm:block">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="collections" className="scroll-mt-28 py-16 sm:py-24">
        <div className="store-container">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground">Find your tools</p>
              <h2 className="mt-3 font-display text-4xl uppercase tracking-[-0.04em] sm:text-5xl">Shop by collection</h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              From first chop to final serve, find the pieces that make cooking feel easier.
            </p>
          </div>
          {categories.length > 0 ? (
            <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {categories.map(([category, product], index) => {
                const image = getProductImage(product);
                return (
                  <button
                    type="button"
                    key={category}
                    onClick={() => chooseCategory(category)}
                    className="group relative overflow-hidden bg-secondary text-left"
                  >
                    {image && (
                      <img
                        src={image.url}
                        alt=""
                        className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:aspect-square"
                        loading="lazy"
                      />
                    )}
                    <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-foreground px-4 py-4 text-background">
                      <span>
                        <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-primary">0{index + 1}</span>
                        <span className="mt-1 block text-sm font-bold sm:text-base">{category}</span>
                      </span>
                      <ArrowRight className="size-5 text-primary transition-transform group-hover:translate-x-1" />
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="mt-10 border border-foreground/15 p-8 text-center text-muted-foreground">Collections will appear when products are added.</p>
          )}
        </div>
      </section>

      <section id="shop" className="scroll-mt-24 border-t border-foreground/15 bg-muted py-16 sm:py-24">
        <div className="store-container">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground">The everyday edit</p>
              <h2 className="mt-3 font-display text-4xl uppercase tracking-[-0.04em] sm:text-5xl">Kitchen bestsellers</h2>
            </div>
            <div className="flex flex-wrap gap-2" aria-label="Filter products by collection">
              {["All", ...categories.map(([category]) => category)].map((category) => (
                <button
                  type="button"
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`border px-4 py-2 text-xs font-bold uppercase tracking-wide transition-colors ${
                    activeCategory === category
                      ? "border-foreground bg-foreground text-background"
                      : "border-foreground/20 bg-background text-foreground hover:border-foreground"
                  }`}
                  aria-pressed={activeCategory === category}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
          {visibleProducts.length > 0 ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProducts.map((product) => <ProductCard key={product.node.id} product={product} />)}
            </div>
          ) : (
            <div className="mt-10 border border-foreground/15 bg-background p-12 text-center">
              <h3 className="font-display text-2xl uppercase">No products found</h3>
              <p className="mt-3 text-sm text-muted-foreground">Try another collection or check back soon.</p>
            </div>
          )}
        </div>
      </section>

      <section id="about" className="scroll-mt-24 bg-primary">
        <div className="store-container grid lg:grid-cols-2">
          <div className="py-16 lg:py-24 lg:pr-16">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary-foreground/65">Why Junubone</p>
            <h2 className="mt-4 font-display text-4xl uppercase leading-[0.95] tracking-[-0.05em] text-primary-foreground sm:text-6xl">
              Less fuss.<br />More flavor.
            </h2>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-primary-foreground/75">
              Junubone brings together useful, durable kitchen essentials without the confusing checkout or inflated promises. Just good tools, clear prices, and local convenience.
            </p>
          </div>
          <div className="border-t border-foreground/20 lg:border-l lg:border-t-0">
            {[
              ["01", "Prep with purpose", "Boards, knives, and bowls that keep everyday prep moving."],
              ["02", "Cook with confidence", "Dependable cookware and utensils for the meals you make most."],
              ["03", "Gather and enjoy", "Because the best kitchen tool is the one that brings people together."],
            ].map(([number, title, text]) => (
              <div key={number} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-foreground/20 py-7 last:border-0 lg:px-10 lg:py-8">
                <span className="font-display text-xl text-primary-foreground/45">{number}</span>
                <div>
                  <h3 className="font-bold text-primary-foreground">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-primary-foreground/70">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="store-container grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground">Good to know</p>
            <h2 className="mt-3 font-display text-4xl uppercase tracking-[-0.04em]">Before you order</h2>
          </div>
          <div className="border-t border-foreground/20">
            {[
              ["Where do you deliver?", "Junubone serves customers in Juba, South Sudan. Delivery details and timing are confirmed with your order."],
              ["How do I pay?", "Add your items to the cart and continue to secure Shopify checkout. Your final total and available payment options appear there."],
              ["Which currency is used?", "This development store currently displays SSP, matching its Shopify checkout. The store currency can be changed to USD after the store is claimed."],
            ].map(([question, answer]) => (
              <details key={question} className="group border-b border-foreground/20">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-bold">
                  {question}
                  <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-2xl pb-6 text-sm leading-relaxed text-muted-foreground">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
