import { Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <main className="max-w-4xl mx-auto px-6 py-16 text-[#2c241d]">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0e6d8] border border-[#c6a15b]/30 text-xs font-medium text-[#a6823f] mb-6">
        <Sparkles className="w-3.5 h-3.5" />
        About Luxe Mitti
      </div>

      <h1
        className="text-4xl font-semibold mb-6"
        style={{ fontFamily: "var(--font-playfair), serif" }}
      >
        Crafting Warm, <span className="text-[#c6a15b]">Luxury</span> Spaces
      </h1>

      <div className="space-y-5 text-sm leading-relaxed text-[#4a3f35]">
        <p>
          <strong>Luxe Mitti</strong> is a modern interior design platform
          built to bring timeless, earthy luxury into everyday homes. From rich
          ivory and gold aesthetics to interactive 3D room visualizations, we
          help you imagine and refine your space before a single brick is moved.
        </p>
        <p>
          Whether you are looking for curated interior concepts, high-resolution
          design inspirations, or a simple way to experiment with day and night
          lighting moods, Luxe Mitti brings everything together in one calm,
          focused studio.
        </p>
      </div>
    </main>
  );
}