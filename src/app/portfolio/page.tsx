import { Sparkles, ArrowUpRight } from "lucide-react";
import Link from "next/link";

const projects = [
  {
    title: "Ivory & Gold Minimalist Living Room",
    category: "Living Space",
    mood: "Daylight Luxury",
    description:
      "Warm limewash walls, travertine coffee table, brushed brass accents, and soft linen seating designed for calm everyday living.",
  },
  {
    title: "Terracotta Courtyard Dining",
    category: "Dining Area",
    mood: "Earthy Modern",
    description:
      "Handcrafted clay tones paired with solid teakwood furniture, arched niches, and warm ambient pendant lighting.",
  },
  {
    title: "Nocturne Marble Master Suite",
    category: "Bedroom",
    mood: "Night Ambience",
    description:
      "Deep charcoal accents, backlit headboard wall, champagne-gold trims, and layered warm lighting for a restful evening mood.",
  },
  {
    title: "Botanical Sunroom Studio",
    category: "Workspace",
    mood: "Natural Light",
    description:
      "Open shelving, matte beige textures, natural stone flooring, and indoor greenery crafted for focused creative work.",
  },
];

export default function PortfolioPage() {
  return (
    <main className="max-w-6xl mx-auto px-6 py-16 text-[#2c241d]">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0e6d8] border border-[#c6a15b]/30 text-xs font-medium text-[#a6823f] mb-6">
        <Sparkles className="w-3.5 h-3.5" />
        Curated Spaces
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
        <div>
          <h1
            className="text-4xl font-semibold mb-3"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Our <span className="text-[#c6a15b]">Portfolio</span>
          </h1>
          <p className="text-sm text-[#6e5f52] max-w-xl">
            Explore signature interior concepts crafted with earthy textures,
            warm gold highlights, and balanced day-to-night lighting.
          </p>
        </div>
        <Link
          href="/studio"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full gold-gradient text-[#fffdf9] text-sm font-semibold shadow-sm hover:shadow-md transition-all w-fit"
        >
          Open 3D Studio
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {projects.map((item) => (
          <div
            key={item.title}
            className="group p-6 rounded-2xl bg-[#fffdf9]/85 border border-[#c6a15b]/25 shadow-sm hover:shadow-md transition-all"
          >
            <div className="h-44 rounded-xl bg-gradient-to-br from-[#f0e6d8] via-[#e6d5be] to-[#d5b98e]/60 border border-[#c6a15b]/20 mb-5 flex items-end p-4">
              <span className="px-3 py-1 rounded-full bg-[#fffdf9]/85 backdrop-blur-sm text-[11px] font-medium text-[#a6823f]">
                {item.mood}
              </span>
            </div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#a6823f] mb-1">
              {item.category}
            </p>
            <h2
              className="text-xl font-semibold text-[#2c241d] mb-2"
              style={{ fontFamily: "var(--font-playfair), serif" }}
            >
              {item.title}
            </h2>
            <p className="text-sm text-[#6e5f52] leading-relaxed">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}