import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag, Truck, X } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";

const navigation = [
  { label: "Shop", hash: "shop" },
  { label: "Collections", hash: "collections" },
  { label: "Why Junubone", hash: "about" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const items = useCartStore((state) => state.items);
  const setCartOpen = useCartStore((state) => state.setCartOpen);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <div className="bg-foreground text-background">
        <div className="store-container flex min-h-9 items-center justify-center gap-2 text-center text-[11px] font-semibold uppercase tracking-[0.14em] sm:justify-between">
          <span className="hidden sm:inline">Premium kitchenware</span>
          <span className="flex items-center gap-2"><Truck className="size-3.5 text-primary" /> Delivery across Juba</span>
          <span className="hidden sm:inline">Clear, honest pricing</span>
        </div>
      </div>
      <div className="bg-primary px-4 py-2 text-center text-xs font-bold text-primary-foreground">
        Quality tools. Honest savings. Secure checkout.
      </div>
      <header className="sticky top-0 z-40 border-b border-foreground/15 bg-background/95 backdrop-blur">
        <div className="store-container flex h-20 items-center justify-between gap-6">
          <Link to="/" className="font-display text-2xl tracking-[-0.06em] sm:text-[1.7rem]" aria-label="Junubone home">
            JUNU<span className="inline-block bg-primary px-1 text-primary-foreground">BONE</span>
          </Link>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
            {navigation.map((item) => (
              <Link
                key={item.hash}
                to="/"
                hash={item.hash}
                className="text-sm font-bold transition-colors hover:text-muted-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="relative flex h-11 items-center gap-2 bg-foreground px-4 text-background transition-transform hover:-translate-y-0.5"
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart with ${count} items`}
            >
              <ShoppingBag className="size-5" />
              <span className="hidden text-sm font-bold sm:inline">Cart</span>
              <span className="flex min-w-6 items-center justify-center bg-primary px-1.5 py-0.5 text-xs font-black text-primary-foreground">
                {count}
              </span>
            </button>
            <button
              type="button"
              className="flex size-11 items-center justify-center border border-foreground/20 md:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="border-t border-foreground/15 bg-background px-6 py-4 md:hidden" aria-label="Mobile navigation">
            {navigation.map((item) => (
              <Link
                key={item.hash}
                to="/"
                hash={item.hash}
                className="block border-b border-foreground/10 py-4 text-sm font-bold last:border-0"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
