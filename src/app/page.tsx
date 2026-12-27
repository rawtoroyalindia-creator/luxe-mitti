"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  Cuboid,
  Palette,
  Lightbulb,
  Download,
  ShieldCheck,
} from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { supabase } from "../lib/supabase";

type DesignItem = {
  id: string;
  title: string;
  category: string;
  prompt: string;
  image_url: string;
  is_pro: boolean;
  created_at?: string;
};

const features = [
  {
    icon: Cuboid,
    title: "3D Room Studio",
    desc: "Step into an interactive 3D space and customize ceilings, doors, chandeliers, and furniture A to Z.",
    href: "/studio",
  },
  {
    icon: Lightbulb,
    title: "Mood & Lighting",
    desc: "Switch effortlessly between warm golden daylight, ambient candles, and cinematic night lighting.",
    href: "/studio",
  },
  {
    icon: Palette,
    title: "Curated Aesthetics",
    desc: "Explore creamy minimalist palettes, marble finishes, and bespoke luxury textures.",
    href: "/portfolio",
  },
  {
    icon: Download,
    title: "Save & Export",
    desc: "Save your progress anytime to continue later and download high-resolution renders of your design.",
    href: "/studio",
  },
];

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [designs, setDesigns] = useState<DesignItem[]>([]);
  const [loadingDesigns, setLoadingDesigns] = useState(true);

  useEffect(() => {
    let isMounted = true;

    supabase.auth.getUser().then(({ data }) => {
      if (isMounted) setIsLoggedIn(!!data.user);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (isMounted) setIsLoggedIn(!!session?.user);
      }
    );

    // Supabase se sirf shuruati 3 free designs load karein
    const fetchTopDesigns = async () => {
      setLoadingDesigns(true);
      const { data, error } = await supabase
        .from("designs")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(3);

      if (isMounted) {
        if (!error && data) {
          setDesigns(data as DesignItem[]);
        } else {
          setDesigns([]);
        }
        setLoadingDesigns(false);
      }
    };

    fetchTopDesigns();

    return () => {
      isMounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#faf6f0] text-[#2c241d] overflow-x-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-36 pb-24 md:pt-44 md:pb-32 px-6 md:px-10">
        {/* Soft Animated Ambient Blobs */}
        <motion.div
          animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.5, 0.35] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-16 -left-24 w-80 h-80 rounded-full bg-[#e6d5b8] blur-3xl pointer-events-none"
        />
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.25, 0.4, 0.25] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute top-32 -right-24 w-96 h-96 rounded-full bg-[#c6a15b]/30 blur-3xl pointer-events-none"
        />

        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full luxury-glass text-xs font-medium tracking-widest uppercase text-[#a6823f] mb-8"
          >
            <Sparkles className="w-3.5 h-3.5" />
            All-in-One 3D Interior Design Platform
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="text-4xl sm:text-6xl md:text-7xl font-semibold tracking-tight leading-[1.1] text-[#2c241d]"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Design, Explore & Create in{" "}
            <span className="text-[#c6a15b] italic">3D Luxury</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="mt-6 text-base sm:text-lg text-[#6e5f52] max-w-2xl mx-auto leading-relaxed"
          >
            Your complete creative hub to explore curated AI interior prompts,
            customize rooms in our interactive 3D Studio, and download
            high-resolution luxury concepts.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/studio"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full gold-gradient text-[#fffdf9] text-sm font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
            >
              Launch 3D Studio
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/portfolio"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full border border-[#c6a15b]/40 bg-[#fffdf9]/80 text-[#2c241d] text-sm font-medium hover:bg-[#f0e6d8] transition-all duration-300"
            >
              Explore Portfolio
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <div className="flex items-center justify-between mb-8">
          <p className="text-xs uppercase tracking-widest text-[#a6823f] font-medium">
            Studio Features
          </p>
          <Link
            href="/portfolio"
            className="text-sm font-medium text-[#a6823f] hover:text-[#2c241d] inline-flex items-center gap-1 transition-colors"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Link key={item.title} href={item.href} className="block h-full">
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.65,
                    delay: idx * 0.12,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -6 }}
                  className="h-full p-7 rounded-3xl luxury-glass shadow-[0_8px_30px_rgba(44,36,29,0.04)] hover:shadow-[0_16px_40px_rgba(198,161,91,0.14)] transition-shadow duration-300 cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#f0e6d8] flex items-center justify-center text-[#a6823f] mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3
                    className="text-xl font-semibold text-[#2c241d] mb-2"
                    style={{ fontFamily: "var(--font-playfair), serif" }}
                  >
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#6e5f52] leading-relaxed">
                    {item.desc}
                  </p>
                </motion.div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Signature Showcase (Live from Supabase - Max 3 Free Designs) */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#a6823f] font-medium mb-2">
              Signature Collection
            </p>
            <h2
              className="text-3xl md:text-4xl font-semibold text-[#2c241d]"
              style={{ fontFamily: "var(--font-playfair), serif" }}
            >
              Curated Interior Concepts
            </h2>
          </div>
          <Link
            href="/portfolio"
            className="text-sm font-medium text-[#a6823f] hover:text-[#2c241d] inline-flex items-center gap-1 transition-colors"
          >
            View all designs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingDesigns ? (
          <p className="text-sm text-[#6e5f52]">Loading designs...</p>
        ) : designs.length === 0 ? (
          <div className="p-10 text-center rounded-3xl luxury-glass border border-[#c6a15b]/25 text-sm text-[#6e5f52]">
            No designs uploaded yet. Upload your first design from the{" "}
            <Link href="/portfolio" className="text-[#a6823f] font-medium underline">
              Portfolio
            </Link>{" "}
            page.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {designs.map((room, idx) => (
              <Link key={room.id} href="/portfolio" className="block">
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.7,
                    delay: idx * 0.15,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -8 }}
                  className="group rounded-3xl overflow-hidden luxury-glass shadow-sm hover:shadow-xl transition-all duration-500 h-full cursor-pointer"
                >
                  <div className="h-60 bg-gradient-to-br from-[#e9dcc9] via-[#f5ede1] to-[#d9c4a6] relative flex items-end p-5 overflow-hidden">
                    {room.image_url && (
                      <img
                        src={room.image_url}
                        alt={room.title}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    )}
                    <span className="relative z-10 px-3 py-1 rounded-full bg-[#fffdf9]/85 backdrop-blur-sm text-[11px] font-medium text-[#2c241d]">
                      Free
                    </span>
                  </div>
                  <div className="p-6">
                    <p className="text-xs uppercase tracking-wider text-[#a6823f] mb-1">
                      {room.category}
                    </p>
                    <h3
                      className="text-xl font-semibold text-[#2c241d] group-hover:text-[#a6823f] transition-colors"
                      style={{ fontFamily: "var(--font-playfair), serif" }}
                    >
                      {room.title}
                    </h3>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Bottom CTA Banner */}
      <section className="max-w-5xl mx-auto px-6 md:px-10 py-14">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="rounded-[2rem] p-10 md:p-14 text-center luxury-glass border border-[#c6a15b]/30 shadow-[0_20px_60px_rgba(198,161,91,0.12)]"
        >
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#a6823f] font-medium mb-4">
            <ShieldCheck className="w-4 h-4" />
            Save Projects & Continue Anytime
          </div>
          <h2
            className="text-3xl md:text-5xl font-semibold text-[#2c241d]"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Ready to Design Your Own{" "}
            <span className="text-[#c6a15b]">Luxury Room?</span>
          </h2>
          <p className="mt-4 text-sm md:text-base text-[#6e5f52] max-w-xl mx-auto">
            {isLoggedIn
              ? "You are signed in. Open the 3D Studio to build your space or explore our curated portfolio."
              : "Sign in to save your 3D designs to your personal account, upload room photos with notes, and download high-resolution renders."}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/studio"
              className="px-8 py-3.5 rounded-full gold-gradient text-[#fffdf9] text-sm font-semibold shadow-md hover:scale-105 transition-transform"
            >
              Open 3D Studio
            </Link>
            {isLoggedIn ? (
              <Link
                href="/portfolio"
                className="px-8 py-3.5 rounded-full border border-[#c6a15b]/40 bg-[#fffdf9] text-[#2c241d] text-sm font-medium hover:bg-[#f0e6d8] transition-colors"
              >
                Explore Portfolio
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-8 py-3.5 rounded-full border border-[#c6a15b]/40 bg-[#fffdf9] text-[#2c241d] text-sm font-medium hover:bg-[#f0e6d8] transition-colors"
              >
                Sign In / Create Account
              </Link>
            )}
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}