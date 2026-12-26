import Link from "next/link";
import {
  Sparkles,
  Cuboid,
  Palette,
  Lightbulb,
  Layers,
  ArrowRight,
  Compass,
  HeartHandshake,
} from "lucide-react";

const offerings = [
  {
    icon: Cuboid,
    title: "Interactive 3D Studio",
    desc: "Plan rooms and multi-level structures right in your browser with snap-to-grid walls, roofs, glass panels, furniture, and plants.",
  },
  {
    icon: Palette,
    title: "Curated Luxury Aesthetics",
    desc: "Explore warm ivory, earthy terracotta, champagne gold, and modern neutral palettes crafted for timeless living spaces.",
  },
  {
    icon: Lightbulb,
    title: "Day & Night Mood Preview",
    desc: "Test how natural daylight and warm ambient evening lighting transform your walls, floors, and decor before making real changes.",
  },
  {
    icon: Layers,
    title: "Portfolio & Prompt Packs",
    desc: "Browse photorealistic interior concepts and curated digital assets designed to inspire homeowners, creators, and designers.",
  },
];

const values = [
  {
    icon: Compass,
    title: "Clarity Before Construction",
    desc: "Visualizing layouts, colors, and lighting moods early helps avoid costly guesswork when renovating or decorating a room.",
  },
  {
    icon: Sparkles,
    title: "Earthy, Timeless Luxury",
    desc: "We blend rooted natural textures—like clay, stone, oak, and linen—with refined metallic accents that feel calm and inviting.",
  },
  {
    icon: HeartHandshake,
    title: "Accessible Design Tools",
    desc: "Great interior design shouldn't require complex desktop software. Luxe Mitti brings visualization and inspiration into one simple web studio.",
  },
];

export default function AboutPage() {
  return (
    <main className="max-w-6xl mx-auto px-6 py-16 md:py-24 text-[#2c241d]">
      {/* Hero Header */}
      <section className="max-w-3xl mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f0e6d8] border border-[#c6a15b]/30 text-xs font-medium tracking-wider uppercase text-[#a6823f] mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          About Luxe Mitti
        </div>

        <h1
          className="text-4xl md:text-5xl font-semibold leading-tight mb-6"
          style={{ fontFamily: "var(--font-playfair), serif" }}
        >
          Crafting Warm, <span className="text-[#c6a15b]">Timeless</span> Luxury
          Spaces
        </h1>

        <p className="text-base md:text-lg leading-relaxed text-[#5a4d41]">
          <strong>Luxe Mitti</strong> is a modern interior design and 3D
          visualization platform built to bring grounded, earthy luxury into
          everyday homes. From rich ivory and champagne-gold palettes to an
          interactive browser-based 3D Studio, we help you imagine, build, and
          refine your space before a single brick is moved.
        </p>
      </section>

      {/* Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
        <div className="p-8 rounded-3xl bg-[#fffdf9] border border-[#c6a15b]/25 shadow-sm">
          <p className="text-xs uppercase tracking-widest text-[#a6823f] font-semibold mb-3">
            Our Story
          </p>
          <h2
            className="text-2xl font-semibold mb-3"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Where Earthy Craft Meets Digital Design
          </h2>
          <p className="text-sm leading-relaxed text-[#4a3f35]">
            Inspired by the warmth of natural materials (<em>mitti</em>) and the
            poise of contemporary architecture, Luxe Mitti started with a simple
            idea: interior inspiration should be both breathtaking and
            practical. Today, the platform unites curated room concepts, AI
            design prompts, and hands-on 3D space planning under one roof.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-[#f4ead7]/60 border border-[#c6a15b]/30 shadow-sm">
          <p className="text-xs uppercase tracking-widest text-[#a6823f] font-semibold mb-3">
            Our Vision
          </p>
          <h2
            className="text-2xl font-semibold mb-3"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Making Luxury Visualization Effortless
          </h2>
          <p className="text-sm leading-relaxed text-[#4a3f35]">
            Whether you are renovating a single bedroom, planning a complete
            home transformation, or exploring color combinations for a client
            mood board, Luxe Mitti gives you a calm, focused creative space that
            works smoothly across desktop and mobile browsers.
          </p>
        </div>
      </section>

      {/* What We Offer */}
      <section className="mb-16">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-widest text-[#a6823f] font-semibold mb-2">
            What We Offer
          </p>
          <h2
            className="text-3xl font-semibold"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Everything You Need to Design Confidently
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {offerings.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 rounded-3xl bg-[#fffdf9] border border-[#c6a15b]/25 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#f0e6d8] flex items-center justify-center text-[#a6823f] mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3
                  className="text-lg font-semibold mb-2"
                  style={{ fontFamily: "var(--font-playfair), serif" }}
                >
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#5a4d41]">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Design Philosophy */}
      <section className="mb-16">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-widest text-[#a6823f] font-semibold mb-2">
            Our Philosophy
          </p>
          <h2
            className="text-3xl font-semibold"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Built Around Three Core Principles
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {values.map((val) => {
            const Icon = val.icon;
            return (
              <div
                key={val.title}
                className="p-6 rounded-3xl bg-[#fffdf9] border border-[#c6a15b]/20"
              >
                <Icon className="w-5 h-5 text-[#c6a15b] mb-3" />
                <h3 className="text-base font-semibold text-[#2c241d] mb-2">
                  {val.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#5a4d41]">
                  {val.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Call to Action */}
      <section className="rounded-[2rem] p-8 md:p-12 text-center bg-[#2c241d] text-[#faf6f0] shadow-xl">
        <h2
          className="text-3xl md:text-4xl font-semibold mb-3"
          style={{ fontFamily: "var(--font-playfair), serif" }}
        >
          Start Designing Your <span className="text-[#d4af6a]">Dream Space</span>
        </h2>
        <p className="text-sm md:text-base text-[#dfd2c0] max-w-xl mx-auto mb-7">
          Step into the 3D Studio to build your room layout or browse curated
          luxury concepts in our portfolio.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/studio"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#c6a15b] hover:bg-[#b08d47] text-[#fffdf9] text-sm font-semibold transition-colors"
          >
            Open 3D Studio <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#c6a15b]/50 text-[#f5efe6] hover:bg-[#3d332a] text-sm font-medium transition-colors"
          >
            Explore Portfolio
          </Link>
        </div>
      </section>
    </main>
  );
}