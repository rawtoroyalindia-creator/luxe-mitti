"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  LogOut,
  User,
  Menu,
  X,
  ChevronDown,
  Cuboid,
  Layers,
  ShoppingBag,
  ShieldCheck,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { User as SupabaseUser } from "@supabase/supabase-js";

const OWNER_EMAIL = "rawtoroyalindia@gmail.com";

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
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isOwner = user?.email?.toLowerCase() === OWNER_EMAIL;
  const displayName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Account";

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setProfileOpen(false);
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

        {/* Right Side: Login OR Clickable Profile Dropdown */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f0e6d8] hover:bg-[#e7d8c2] border border-[#c6a15b]/35 text-xs font-medium text-[#2c241d] cursor-pointer transition-colors"
              >
                <User className="w-3.5 h-3.5 text-[#a6823f]" />
                <span className="select-none">{displayName}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#6e5f52] transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-[#fffdf9] border border-[#c6a15b]/30 shadow-xl py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-[#c6a15b]/15">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-[#2c241d] truncate">
                        {displayName}
                      </p>
                      {isOwner && (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#a87f31]/15 text-[#8f6a25] text-[10px] font-semibold">
                          <ShieldCheck className="w-3 h-3" />
                          Owner
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#6e5f52] truncate mt-0.5">
                      {user.email}
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/studio"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#4a3f35] hover:bg-[#f4efe6] transition-colors"
                    >
                      <Cuboid className="w-4 h-4 text-[#a6823f]" />
                      Open 3D Studio
                    </Link>
                    <Link
                      href="/portfolio"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#4a3f35] hover:bg-[#f4efe6] transition-colors"
                    >
                      <Layers className="w-4 h-4 text-[#a6823f]" />
                      {isOwner ? "Manage Portfolio" : "Explore Portfolio"}
                    </Link>
                    <Link
                      href="/sale"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#4a3f35] hover:bg-[#f4efe6] transition-colors"
                    >
                      <ShoppingBag className="w-4 h-4 text-[#a6823f]" />
                      {isOwner ? "Manage Store" : "Curated Sale"}
                    </Link>
                  </div>

                  <div className="pt-1 border-t border-[#c6a15b]/15 px-2">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#8f2c2c] hover:bg-[#fdf2f2] transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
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
          {user && (
            <div className="pb-3 mb-1 border-b border-[#c6a15b]/20 flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#2c241d] truncate">
                  {displayName}
                </p>
                <p className="text-xs text-[#6e5f52] truncate">{user.email}</p>
              </div>
              {isOwner && (
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#a87f31]/15 text-[#8f6a25] text-[10px] font-semibold shrink-0">
                  <ShieldCheck className="w-3 h-3" />
                  Owner
                </span>
              )}
            </div>
          )}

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