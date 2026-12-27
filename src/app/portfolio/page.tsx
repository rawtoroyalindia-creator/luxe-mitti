"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  ArrowUpRight,
  Lock,
  Copy,
  Check,
  Plus,
  Trash2,
  X,
  Upload,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { User } from "@supabase/supabase-js";

const OWNER_EMAIL = "rawtoroyalindia@gmail.com";
const HIDDEN_DEFAULTS_KEY = "luxe_mitti_hidden_defaults_v1";

type DesignItem = {
  id: string;
  title: string;
  category: string;
  prompt: string;
  image_url: string;
  is_pro: boolean;
  created_at?: string;
};

const defaultProjects: DesignItem[] = [
  {
    id: "default-1",
    title: "Ivory & Gold Minimalist Living Room",
    category: "Living Space",
    prompt:
      "Warm limewash walls, travertine coffee table, brushed brass accents, and soft linen seating designed for calm everyday living.",
    image_url: "",
    is_pro: false,
  },
  {
    id: "default-2",
    title: "Terracotta Courtyard Dining",
    category: "Dining Area",
    prompt:
      "Handcrafted clay tones paired with solid teakwood furniture, arched niches, and warm ambient pendant lighting.",
    image_url: "",
    is_pro: false,
  },
  {
    id: "default-3",
    title: "Nocturne Marble Master Suite",
    category: "Bedroom",
    prompt:
      "Deep charcoal accents, backlit headboard wall, champagne-gold trims, and layered warm lighting for a restful evening mood.",
    image_url: "",
    is_pro: false,
  },
  {
    id: "default-4",
    title: "Botanical Sunroom Studio",
    category: "Workspace",
    prompt:
      "Open shelving, matte beige textures, natural stone flooring, and indoor greenery crafted for focused creative work.",
    image_url: "",
    is_pro: false,
  },
];

function getHiddenDefaultIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HIDDEN_DEFAULTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function PortfolioPage() {
  const [user, setUser] = useState<User | null>(null);
  const [designs, setDesigns] = useState<DesignItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Prompt Popup Modal state
  const [selectedDesign, setSelectedDesign] = useState<DesignItem | null>(null);

  // Pro Modal state
  const [showProModal, setShowProModal] = useState(false);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">(
    "yearly"
  );

  // Owner Upload Form state
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Living Space");
  const [prompt, setPrompt] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const isOwner = user?.email?.toLowerCase() === OWNER_EMAIL.toLowerCase();

  const fetchDesigns = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("designs")
      .select("*")
      .order("created_at", { ascending: true });

    if (!error && data && data.length > 0) {
      setDesigns(data as DesignItem[]);
    } else {
      const hidden = getHiddenDefaultIds();
      setDesigns(defaultProjects.filter((d) => !hidden.includes(d.id)));
    }
    setLoading(false);
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    fetchDesigns();

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleCopyPrompt = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;
    if (!imageFile || !title.trim() || !prompt.trim()) {
      setErrorMsg("Please fill Title, Prompt, and select an Image.");
      return;
    }

    setUploading(true);
    setErrorMsg("");

    try {
      const fileExt = imageFile.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("designs")
        .upload(fileName, imageFile);

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("designs")
        .getPublicUrl(fileName);

      const { error: insertError } = await supabase.from("designs").insert({
        title: title.trim(),
        category: category.trim() || "Interior",
        prompt: prompt.trim(),
        image_url: publicUrlData.publicUrl,
        is_pro:
          designs.filter((d) => !d.id.startsWith("default-")).length >= 4,
      });

      if (insertError) throw insertError;

      setTitle("");
      setPrompt("");
      setImageFile(null);
      setShowUploadForm(false);
      await fetchDesigns();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (item: DesignItem) => {
    if (!isOwner) return;
    if (!confirm(`Delete "${item.title}"?`)) return;

    if (item.id.startsWith("default-")) {
      const hidden = getHiddenDefaultIds();
      if (!hidden.includes(item.id)) {
        const nextHidden = [...hidden, item.id];
        try {
          localStorage.setItem(HIDDEN_DEFAULTS_KEY, JSON.stringify(nextHidden));
        } catch {
          // Ignore quota errors
        }
      }
      setDesigns((prev) => prev.filter((d) => d.id !== item.id));
      return;
    }

    const { error } = await supabase.from("designs").delete().eq("id", item.id);
    if (!error) {
      await fetchDesigns();
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-6 py-16 text-[#2c241d]">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f0e6d8] border border-[#c6a15b]/30 text-xs font-medium text-[#a6823f] mb-6">
        <Sparkles className="w-3.5 h-3.5" />
        Curated Spaces & AI Prompts
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <h1
            className="text-4xl font-semibold mb-3"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Our <span className="text-[#c6a15b]">Portfolio</span>
          </h1>
          <p className="text-sm text-[#6e5f52] max-w-xl">
            First 4 luxury designs and prompts are completely free. Upgrade to
            Pro to unlock all premium interior concepts and prompts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isOwner && (
            <button
              onClick={() => setShowUploadForm(!showUploadForm)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2c241d] text-[#faf6f0] text-sm font-semibold shadow-sm hover:bg-[#3f342a] transition-all"
            >
              {showUploadForm ? (
                <X className="w-4 h-4" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              {showUploadForm ? "Close Upload" : "Add New Design"}
            </button>
          )}
          <Link
            href="/studio"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full gold-gradient text-[#fffdf9] text-sm font-semibold shadow-sm hover:shadow-md transition-all w-fit"
          >
            Open 3D Studio
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Owner-Only Upload Form */}
      {isOwner && showUploadForm && (
        <form
          onSubmit={handleUpload}
          className="mb-10 p-6 rounded-2xl bg-[#fffdf9] border border-[#c6a15b]/40 shadow-md space-y-4"
        >
          <h2
            className="text-xl font-semibold text-[#2c241d]"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            Upload New Design (Owner Only)
          </h2>

          {errorMsg && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
              {errorMsg}
            </p>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#6e5f52] mb-1">
                Design Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Royal Sapphire Bedroom"
                className="w-full px-3.5 py-2 rounded-xl border border-[#c6a15b]/30 bg-[#faf6f0] text-sm focus:outline-none focus:border-[#a6823f]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6e5f52] mb-1">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Living Space, Bedroom"
                className="w-full px-3.5 py-2 rounded-xl border border-[#c6a15b]/30 bg-[#faf6f0] text-sm focus:outline-none focus:border-[#a6823f]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6e5f52] mb-1">
              AI Prompt
            </label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Paste the full image prompt here..."
              className="w-full px-3.5 py-2 rounded-xl border border-[#c6a15b]/30 bg-[#faf6f0] text-sm focus:outline-none focus:border-[#a6823f]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6e5f52] mb-1">
              Design Image
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                className="text-xs text-[#6e5f52] file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#f0e6d8] file:text-[#2c241d] hover:file:bg-[#e5d5be]"
              />
              {imageFile && (
                <button
                  type="button"
                  onClick={() => setImageFile(null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 border border-red-200 text-xs font-medium text-red-700 hover:bg-red-100"
                >
                  <X className="w-3 h-3" /> Remove
                </button>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full gold-gradient text-[#fffdf9] text-sm font-semibold shadow-sm hover:shadow-md disabled:opacity-60"
          >
            <Upload className="w-4 h-4" />
            {uploading ? "Uploading..." : "Publish Design"}
          </button>
        </form>
      )}

      {/* Designs Grid */}
      {loading ? (
        <p className="text-sm text-[#6e5f52]">Loading designs...</p>
      ) : designs.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#fffdf9] border border-[#c6a15b]/25 text-sm text-[#6e5f52]">
          No designs yet.
          {isOwner && " Click '+ Add New Design' above to publish your first one."}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {designs.map((item, idx) => {
            // Pehle 4 (index 0, 1, 2, 3) FREE, 5ve se LOCKED (owner ko sab dikhega)
            const isLocked = idx >= 4 && !isOwner;

            return (
              <div
                key={item.id}
                className="relative group p-6 rounded-2xl bg-[#fffdf9]/85 border border-[#c6a15b]/25 shadow-sm hover:shadow-md transition-all flex flex-col"
              >
                {/* Owner Delete Button (works for BOTH demo & uploaded designs) */}
                {isOwner && (
                  <button
                    onClick={() => handleDelete(item)}
                    title="Delete design"
                    className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/90 border border-red-200 text-red-600 hover:bg-red-50 shadow-sm cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}

                {/* Image / Gradient Container */}
                <div className="relative h-56 rounded-xl overflow-hidden bg-gradient-to-br from-[#f0e6d8] via-[#e6d5be] to-[#d5b98e]/60 border border-[#c6a15b]/20 mb-5 flex items-end p-4">
                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className={`absolute inset-0 w-full h-full object-cover ${
                        isLocked ? "blur-md scale-105" : ""
                      }`}
                    />
                  )}

                  {isLocked ? (
                    <button
                      onClick={() => setShowProModal(true)}
                      className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/35 backdrop-blur-[2px] text-white"
                    >
                      <span className="w-11 h-11 rounded-full bg-[#a87f31] flex items-center justify-center shadow-lg mb-2">
                        <Lock className="w-5 h-5" />
                      </span>
                      <span className="text-sm font-semibold">
                        Pro Design — Click to Unlock
                      </span>
                    </button>
                  ) : (
                    <span className="relative z-10 px-3 py-1 rounded-full bg-[#fffdf9]/90 backdrop-blur-sm text-[11px] font-medium text-[#a6823f]">
                      {idx < 4 ? "Free" : "Pro"}
                    </span>
                  )}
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

                {isLocked ? (
                  <button
                    onClick={() => setShowProModal(true)}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#a87f31] hover:underline"
                  >
                    <Lock className="w-3.5 h-3.5" /> Unlock prompt with Luxe
                    Mitti Pro
                  </button>
                ) : (
                  <div className="space-y-3 mt-auto">
                    <p className="text-sm text-[#6e5f52] leading-relaxed line-clamp-3">
                      {item.prompt}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedDesign(item)}
                        className="text-xs font-semibold text-[#a6823f] hover:underline cursor-pointer"
                      >
                        View Prompt
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(item.id, item.prompt)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f0e6d8] border border-[#c6a15b]/30 text-xs font-medium text-[#2c241d] hover:bg-[#e5d5be] transition-colors cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-green-700" />{" "}
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy Prompt
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* View Full Prompt Popup Modal */}
      {selectedDesign && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setSelectedDesign(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#fffdf9] border border-[#c6a15b]/40 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedDesign(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-[#faf6f0] hover:bg-[#f0e6d8] text-[#2c241d] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {selectedDesign.image_url && (
              <img
                src={selectedDesign.image_url}
                alt={selectedDesign.title}
                className="mb-4 max-h-72 w-full rounded-2xl object-cover border border-[#c6a15b]/20"
              />
            )}

            <p className="text-xs font-medium uppercase tracking-wider text-[#a6823f] mb-1">
              {selectedDesign.category}
            </p>
            <h2
              className="text-2xl font-semibold text-[#2c241d] mb-4"
              style={{ fontFamily: "var(--font-playfair), serif" }}
            >
              {selectedDesign.title}
            </h2>

            <div className="max-h-60 overflow-y-auto rounded-xl bg-[#faf6f0] border border-[#c6a15b]/25 p-4 text-sm leading-relaxed text-[#4a3f35] whitespace-pre-line">
              {selectedDesign.prompt}
            </div>

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedDesign(null)}
                className="px-4 py-2 rounded-full border border-[#c6a15b]/40 text-xs font-medium text-[#2c241d] hover:bg-[#f0e6d8] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() =>
                  handleCopyPrompt(selectedDesign.id, selectedDesign.prompt)
                }
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full gold-gradient text-[#fffdf9] text-xs font-semibold shadow-sm hover:shadow-md cursor-pointer"
              >
                {copiedId === selectedDesign.id ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Full Prompt
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pro Modal */}
      {showProModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative max-w-md w-full rounded-3xl bg-[#fffdf9] border border-[#c6a15b]/40 p-6 shadow-2xl">
            <button
              onClick={() => setShowProModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#f0e6d8]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center mb-4">
              <div className="w-11 h-11 rounded-full bg-[#a87f31] flex items-center justify-center mx-auto mb-2.5">
                <Lock className="w-5 h-5 text-white" />
              </div>
              <h2
                className="text-2xl font-semibold"
                style={{ fontFamily: "var(--font-playfair), serif" }}
              >
                Luxe Mitti <span className="text-[#a87f31]">Pro</span>
              </h2>
              <p className="text-xs text-[#5a4d41] mt-1">
                Unlock all premium interior images, prompts &amp; 3D Studio
                assets
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <button
                onClick={() => setBillingCycle("monthly")}
                className={`p-3 rounded-2xl border text-left ${
                  billingCycle === "monthly"
                    ? "border-[#a87f31] bg-[#f4ead7]"
                    : "border-[#c6a15b]/25 bg-white"
                }`}
              >
                <p className="text-xs text-[#6e5f52]">Monthly</p>
                <p className="text-xl font-bold text-[#2c241d]">
                  ₹199<span className="text-xs font-normal">/mo</span>
                </p>
              </button>

              <button
                onClick={() => setBillingCycle("yearly")}
                className={`relative p-3 rounded-2xl border text-left ${
                  billingCycle === "yearly"
                    ? "border-[#a87f31] bg-[#f4ead7]"
                    : "border-[#c6a15b]/25 bg-white"
                }`}
              >
                <span className="absolute -top-2 right-2 px-2 py-0.5 rounded-full bg-[#a87f31] text-[9px] font-bold text-white">
                  SAVE 58%
                </span>
                <p className="text-xs text-[#6e5f52]">1 Year</p>
                <p className="text-xl font-bold text-[#2c241d]">
                  ₹999<span className="text-xs font-normal">/yr</span>
                </p>
              </button>
            </div>

            <ul className="space-y-1.5 text-xs text-[#4a3f35] mb-5">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#a87f31]" />
                Unlimited access to all Portfolio images &amp; AI prompts
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#a87f31]" />
                All 250+ 3D Studio assets &amp; 4K Ultra-HD exports
              </li>
            </ul>

            <button
              onClick={() => setShowProModal(false)}
              className="w-full py-2.5 rounded-full bg-[#a87f31] hover:bg-[#8f6a25] text-white text-sm font-semibold shadow-md transition-all"
            >
              {billingCycle === "yearly"
                ? "Unlock Pro — ₹999 / Year (Coming Soon)"
                : "Unlock Pro — ₹199 / Month (Coming Soon)"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}