"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, LogOut, User, Menu, X } from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { User as SupabaseUser } from "@supabase/supabase-js";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "3D Studio", href: "/studio" },
  { name: "Portfolio", href: "/portfolio" },
  { name: "Sale", href: "/sale" },
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    // Current logged-in user check
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
    });

    // Login / Logout changes listen karo
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setMenuOpen(false);
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-[#faf6f0]/80 border-b border-[#c6a15b]/20">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full gold-gradient flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 text-[#fffdf9]" />
          </div>
          <span
            className="text-xl font-semibold tracking-wide text-[#2c241d]"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Luxe <span className="text-[#c6a15b]">Mitti</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-[#6e5f52] hover:text-[#2c241d] transition-colors"
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Right Side: Login OR User/Logout */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f0e6d8] border border-[#c6a15b]/30 text-xs font-medium text-[#2c241d]">
                <User className="w-3.5 h-3.5 text-[#a6823f]" />
                {user.user_metadata?.full_name || user.email?.split("@")[0]}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#c6a15b]/40 text-xs font-medium text-[#6e5f52] hover:text-[#2c241d] hover:bg-[#f0e6d8]/60 transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="px-5 py-2 rounded-full gold-gradient text-[#fffdf9] text-sm font-semibold shadow-sm hover:shadow-md hover:scale-[1.03] transition-all"
            >
              Login
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2 text-[#2c241d]"
          aria-label="Toggle Menu"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="md:hidden bg-[#faf6f0] border-t border-[#c6a15b]/20 px-6 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block text-sm font-medium text-[#6e5f52] hover:text-[#2c241d]"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-2 border-t border-[#c6a15b]/20">
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full border border-[#c6a15b]/40 text-sm font-medium text-[#2c241d]"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="block w-full text-center py-2.5 rounded-full gold-gradient text-[#fffdf9] text-sm font-semibold"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}