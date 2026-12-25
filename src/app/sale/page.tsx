import { ShoppingBag, Sparkles } from "lucide-react";
import Link from "next/link";

const products = [
  {
    title: "Luxury Interior Prompt Pack (25 Prompts)",
    type: "Digital Template",
    price: "₹299",
    oldPrice: "₹599",
    description:
      "Photorealistic AI prompts tailored for creamy-gold living rooms, marble kitchens, and serene bedrooms.",
  },
  {
    title: "Earthy Modern Lookbook PDF",
    type: "Digital Catalog",
    price: "₹499",
    oldPrice: "₹899",
    description:
      "A curated visual guide covering wall textures, colour palettes, lighting moods, and decor pairings.",
  },
  {
    title: "Boho Neutral Wall Art Set",
    type: "Printable Decor",
    price: "₹349",
    oldPrice: "₹699",
    description:
      "High-resolution minimalist art prints ready to frame for living rooms, hallways, or home offices.",
  },
];

export default function SalePage() {
  return (
    <main className="max-w-6xl mx-auto px-6 py-16 text-[#2c241d]">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0e6d8] border border-[#c6a15b]/30 text-xs font-medium text-[#a6823f] mb-6">
        <Sparkles className="w-3.5 h-3.5" />
        Luxe Mitti Store
      </div>

      <h1
        className="text-4xl font-semibold mb-3"
        style={{ fontFamily: "var(--font-playfair), serif" }}
      >
        Curated <span className="text-[#c6a15b]">Sale</span>
      </h1>
      <p className="text-sm text-[#6e5f52] max-w-xl mb-12">
        Digital design assets, prompt collections, and printable decor crafted
        to bring warm luxury to your space.
      </p>

      <div className="grid md:grid-cols-3 gap-6">
        {products.map((product) => (
          <div
            key={product.title}
            className="flex flex-col p-6 rounded-2xl bg-[#fffdf9]/85 border border-[#c6a15b]/25 shadow-sm hover:shadow-md transition-all"
          >
            <span className="text-[11px] font-medium uppercase tracking-wider text-[#a6823f] mb-2">
              {product.type}
            </span>
            <h2
              className="text-lg font-semibold text-[#2c241d] mb-2"
              style={{ fontFamily: "var(--font-playfair), serif" }}
            >
              {product.title}
            </h2>
            <p className="text-sm text-[#6e5f52] leading-relaxed mb-6 flex-1">
              {product.description}
            </p>
            <div className="flex items-center justify-between pt-4 border-t border-[#c6a15b]/20">
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-semibold text-[#2c241d]">
                  {product.price}
                </span>
                <span className="text-xs text-[#6e5f52] line-through">
                  {product.oldPrice}
                </span>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full gold-gradient text-[#fffdf9] text-xs font-semibold shadow-sm hover:scale-[1.03] transition-all"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Enquire
              </Link>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}