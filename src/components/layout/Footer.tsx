"use client";

import Link from "next/link";
import { Sparkles, Camera, PlayCircle, Mail, ArrowUpRight } from "lucide-react";

const exploreLinks = [
  { name: "Home", href: "/" },
  { name: "3D Studio", href: "/studio" },
  { name: "Portfolio", href: "/portfolio" },
  { name: "Sale", href: "/sale" },
];

const companyLinks = [
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/contact" },
  { name: "Login", href: "/login" },
];

export default function Footer() {
  return (
    <footer className="relative bg-[#f0e6d8]/70 border-t border-[#e6d9c6] text-[#2c241d] mt-24">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        {/* Brand Column */}
        <div className="md:col-span-2 space-y-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full gold-gradient flex items-center justify-center shadow-sm">
              <Sparkles className="w-4 h-4 text-[#fffdf9]" />
            </div>
            <span
              className="text-2xl font-semibold tracking-wide"
              style={{ fontFamily: "var(--font-playfair), serif" }}
            >
              Luxe <span className="text-[#c6a15b]">Mitti</span>
            </span>
          </Link>
          <p className="text-sm text-[#6e5f52] max-w-md leading-relaxed">
            Curating timeless luxury interiors and empowering creators to design
            bespoke spaces in our interactive 3D Studio.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <a
              href="#"
              aria-label="Instagram"
              className="w-10 h-10 rounded-full border border-[#e6d9c6] bg-[#fffdf9] flex items-center justify-center text-[#2c241d] hover:border-[#c6a15b] hover:text-[#c6a15b] transition-colors"
            >
              <Camera className="w-4 h-4" />
            </a>
            <a
              href="#"
              aria-label="YouTube"
              className="w-10 h-10 rounded-full border border-[#e6d9c6] bg-[#fffdf9] flex items-center justify-center text-[#2c241d] hover:border-[#c6a15b] hover:text-[#c6a15b] transition-colors"
            >
              <PlayCircle className="w-4 h-4" />
            </a>
            <a
              href="mailto:hello@luxemitti.com"
              aria-label="Email"
              className="w-10 h-10 rounded-full border border-[#e6d9c6] bg-[#fffdf9] flex items-center justify-center text-[#2c241d] hover:border-[#c6a15b] hover:text-[#c6a15b] transition-colors"
            >
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Explore Links */}
        <div>
          <h4
            className="text-base font-semibold mb-4 tracking-wide"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Explore
          </h4>
          <ul className="space-y-3">
            {exploreLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-sm text-[#6e5f52] hover:text-[#a6823f] inline-flex items-center gap-1 transition-colors"
                >
                  {link.name}
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Company Links */}
        <div>
          <h4
            className="text-base font-semibold mb-4 tracking-wide"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Studio
          </h4>
          <ul className="space-y-3">
            {companyLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-sm text-[#6e5f52] hover:text-[#a6823f] transition-colors"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-[#e6d9c6]/80 py-5 px-6 text-center text-xs text-[#6e5f52]">
        © 2026 Luxe Mitti. All rights reserved.
      </div>
    </footer>
  );
}