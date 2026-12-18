import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getWhatsAppOrderUrl, WHATSAPP_NUMBER } from "@/lib/whatsapp";

export function SiteFooter() {
  return (
    <footer className="bg-foreground text-background">
      <div className="store-container grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr] md:py-20">
        <div>
          <Link to="/" className="font-display text-3xl tracking-[-0.06em]">
            JUNU<span className="bg-primary px-1 text-primary-foreground">BONE</span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-background/65">
            Dependable cookware and kitchen essentials, thoughtfully selected for everyday cooking in Juba.
          </p>
          <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-primary">
            <MapPin className="size-4" /> Juba, South Sudan
          </p>
          <Button asChild variant="link" className="mt-3 h-auto p-0 text-primary">
            <a href={getWhatsAppOrderUrl()} target="_blank" rel="noopener noreferrer">
              <MessageCircle /> WhatsApp {WHATSAPP_NUMBER}
            </a>
          </Button>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Explore</h2>
          <div className="mt-5 flex flex-col items-start gap-3 text-sm">
            <Link to="/" hash="shop" className="hover:text-primary">Bestsellers</Link>
            <Link to="/" hash="collections" className="hover:text-primary">Collections</Link>
            <Link to="/" hash="about" className="hover:text-primary">Why Junubone</Link>
          </div>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Shop confidently</h2>
          <p className="mt-5 text-sm leading-relaxed text-background/65">
            Secure online checkout, transparent pricing, and delivery confirmation before your order is on its way.
          </p>
          <Link to="/" hash="shop" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">
            Find your next essential <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
      <div className="border-t border-background/15">
        <div className="store-container flex flex-col gap-2 py-5 text-xs text-background/55 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Junubone Kitchenware</span>
          <span>Prices confirmed at checkout · Built for Juba kitchens</span>
        </div>
      </div>
    </footer>
  );
}
