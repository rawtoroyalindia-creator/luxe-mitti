"use client";

import { useEffect, useState } from "react";
import {
  ShoppingBag,
  Sparkles,
  Plus,
  Trash2,
  X,
  Check,
  ShieldCheck,
} from "lucide-react";
import { supabase } from "../../lib/supabase";

type SaleProduct = {
  id: string;
  title: string;
  type: string;
  price: string;
  oldPrice: string;
  description: string;
  buyLink?: string;
};

const OWNER_EMAIL = "rawtoroyalindia@gmail.com";
const STORAGE_KEY = "luxe_mitti_sale_products_v1";

const DEFAULT_PRODUCTS: SaleProduct[] = [
  {
    id: "prod-1",
    title: "Luxury Interior Prompt Pack (25 Prompts)",
    type: "Digital Template",
    price: "₹299",
    oldPrice: "₹599",
    description:
      "Photorealistic AI prompts tailored for creamy-gold living rooms, marble kitchens, and serene bedrooms.",
  },
  {
    id: "prod-2",
    title: "Earthy Modern Lookbook PDF",
    type: "Digital Catalog",
    price: "₹499",
    oldPrice: "₹899",
    description:
      "A curated visual guide covering wall textures, colour palettes, lighting moods, and decor pairings.",
  },
  {
    id: "prod-3",
    title: "Boho Neutral Wall Art Set",
    type: "Printable Decor",
    price: "₹349",
    oldPrice: "₹699",
    description:
      "High-resolution minimalist art prints ready to frame for living rooms, hallways, or home offices.",
  },
];

export default function SalePage() {
  const [products, setProducts] = useState<SaleProduct[]>(DEFAULT_PRODUCTS);
  const [isOwner, setIsOwner] = useState(false);

  // Add Product Modal state (Owner only)
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState("Digital Template");
  const [newPrice, setNewPrice] = useState("");
  const [newOldPrice, setNewOldPrice] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newBuyLink, setNewBuyLink] = useState("");

  // Purchase Modal state (Customers)
  const [selectedProduct, setSelectedProduct] = useState<SaleProduct | null>(
    null
  );

  // Load saved products from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SaleProduct[];
        if (Array.isArray(parsed)) {
          setProducts(parsed);
        }
      }
    } catch {
      // Ignore corrupt storage
    }
  }, []);

  // Check if logged-in user is the owner
  useEffect(() => {
    let isMounted = true;

    supabase.auth.getUser().then(({ data }) => {
      if (isMounted) {
        setIsOwner(data.user?.email?.toLowerCase() === OWNER_EMAIL);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (isMounted) {
          setIsOwner(session?.user?.email?.toLowerCase() === OWNER_EMAIL);
        }
      }
    );

    return () => {
      isMounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const saveProducts = (next: SaleProduct[]) => {
    setProducts(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner || !newTitle.trim() || !newPrice.trim()) return;

    const item: SaleProduct = {
      id: `prod-${Date.now()}`,
      title: newTitle.trim(),
      type: newType.trim() || "Digital Asset",
      price: newPrice.trim().startsWith("₹")
        ? newPrice.trim()
        : `₹${newPrice.trim()}`,
      oldPrice: newOldPrice.trim()
        ? newOldPrice.trim().startsWith("₹")
          ? newOldPrice.trim()
          : `₹${newOldPrice.trim()}`
        : "",
      description:
        newDesc.trim() ||
        "Curated luxury digital asset crafted by Luxe Mitti.",
      buyLink: newBuyLink.trim() || undefined,
    };

    saveProducts([item, ...products]);
    setNewTitle("");
    setNewPrice("");
    setNewOldPrice("");
    setNewDesc("");
    setNewBuyLink("");
    setShowAddModal(false);
  };

  const handleDeleteProduct = (id: string) => {
    if (!isOwner) return;
    if (!confirm("Delete this product from the store?")) return;
    saveProducts(products.filter((p) => p.id !== id));
  };

  return (
    <main className="max-w-6xl mx-auto px-6 py-16 text-[#2c241d]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
        <div>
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
          <p className="text-sm text-[#6e5f52] max-w-xl">
            Digital design assets, prompt collections, and printable decor
            crafted to bring warm luxury to your space.
          </p>
        </div>

        {/* Owner-Only Add Button */}
        {isOwner && (
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2c241d] hover:bg-[#3d332a] text-[#faf6f0] text-sm font-semibold shadow-sm transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        )}
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#fffdf9] border border-[#c6a15b]/25 text-sm text-[#6e5f52]">
          No products listed yet.
          {isOwner && " Click '+ Add Product' to list your first bundle."}
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="relative flex flex-col p-6 rounded-2xl bg-[#fffdf9]/85 border border-[#c6a15b]/25 shadow-sm hover:shadow-md transition-all"
            >
              {/* Owner-Only Delete Button */}
              {isOwner && (
                <button
                  onClick={() => handleDeleteProduct(product.id)}
                  title="Delete Product"
                  className="absolute top-4 right-4 p-2 rounded-full text-[#8f2c2c] bg-[#fdf2f2] hover:bg-[#f9e1e1] border border-[#8f2c2c]/20 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}

              <span className="text-[11px] font-medium uppercase tracking-wider text-[#a6823f] mb-2 pr-8">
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
                  {product.oldPrice && (
                    <span className="text-xs text-[#6e5f52] line-through">
                      {product.oldPrice}
                    </span>
                  )}
                </div>

                {product.buyLink ? (
                  <a
                    href={product.buyLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full gold-gradient text-[#fffdf9] text-xs font-semibold shadow-sm hover:scale-[1.03] transition-all"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Purchase
                  </a>
                ) : (
                  <button
                    onClick={() => setSelectedProduct(product)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full gold-gradient text-[#fffdf9] text-xs font-semibold shadow-sm hover:scale-[1.03] transition-all"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Purchase
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Owner-Only Add Product Modal */}
      {isOwner && showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative max-w-md w-full rounded-3xl bg-[#fffdf9] border border-[#c6a15b]/40 p-6 shadow-2xl">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#f0e6d8]"
            >
              <X className="w-4 h-4" />
            </button>

            <h2
              className="text-2xl font-semibold mb-1"
              style={{ fontFamily: "var(--font-playfair), serif" }}
            >
              Add New <span className="text-[#c6a15b]">Product</span>
            </h2>
            <p className="text-xs text-[#6e5f52] mb-5">
              Only visible to you ({OWNER_EMAIL}).
            </p>

            <form onSubmit={handleAddProduct} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#4a3f35] mb-1">
                  Product Title *
                </label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Modern Villa Prompt Pack"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#c6a15b]/35 bg-white text-sm outline-none focus:border-[#a87f31]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4a3f35] mb-1">
                  Category / Type
                </label>
                <input
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  placeholder="e.g. Digital Template, PDF Catalog"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#c6a15b]/35 bg-white text-sm outline-none focus:border-[#a87f31]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#4a3f35] mb-1">
                    Price (₹) *
                  </label>
                  <input
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="299"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#c6a15b]/35 bg-white text-sm outline-none focus:border-[#a87f31]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4a3f35] mb-1">
                    Original Price (₹)
                  </label>
                  <input
                    value={newOldPrice}
                    onChange={(e) => setNewOldPrice(e.target.value)}
                    placeholder="599"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#c6a15b]/35 bg-white text-sm outline-none focus:border-[#a87f31]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4a3f35] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="What is included in this pack?"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#c6a15b]/35 bg-white text-sm outline-none focus:border-[#a87f31]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4a3f35] mb-1">
                  Payment Link (Optional)
                </label>
                <input
                  value={newBuyLink}
                  onChange={(e) => setNewBuyLink(e.target.value)}
                  placeholder="https://rzp.io/... or Gumroad link"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#c6a15b]/35 bg-white text-sm outline-none focus:border-[#a87f31]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-full gold-gradient text-[#fffdf9] text-sm font-semibold shadow-md mt-2"
              >
                Publish Product
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Customer Purchase Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative max-w-md w-full rounded-3xl bg-[#fffdf9] border border-[#c6a15b]/40 p-6 shadow-2xl">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#f0e6d8]"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#a6823f] font-semibold mb-2">
              <ShieldCheck className="w-4 h-4" />
              Secure Digital Purchase
            </div>

            <h2
              className="text-2xl font-semibold mb-1"
              style={{ fontFamily: "var(--font-playfair), serif" }}
            >
              {selectedProduct.title}
            </h2>

            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-2xl font-bold text-[#2c241d]">
                {selectedProduct.price}
              </span>
              {selectedProduct.oldPrice && (
                <span className="text-sm text-[#6e5f52] line-through">
                  {selectedProduct.oldPrice}
                </span>
              )}
            </div>

            <p className="text-sm text-[#5a4d41] leading-relaxed mb-5">
              {selectedProduct.description}
            </p>

            <ul className="space-y-1.5 text-xs text-[#4a3f35] mb-6">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#a87f31]" />
                Instant digital delivery after payment confirmation
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-[#a87f31]" />
                Curated exclusively by Luxe Mitti
              </li>
            </ul>

            <a
              href={`mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(
                `Purchase Request: ${selectedProduct.title} (${selectedProduct.price})`
              )}`}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-full gold-gradient text-[#fffdf9] text-sm font-semibold shadow-md"
            >
              <ShoppingBag className="w-4 h-4" />
              Proceed to Purchase ({selectedProduct.price})
            </a>
          </div>
        </div>
      )}
    </main>
  );
}