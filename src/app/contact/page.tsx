import { Mail, MapPin } from "lucide-react";

export default function ContactPage() {
  return (
    <main className="max-w-4xl mx-auto px-6 py-16 text-[#2c241d]">
      <h1
        className="text-4xl font-semibold mb-4"
        style={{ fontFamily: "var(--font-playfair), serif" }}
      >
        Get in <span className="text-[#c6a15b]">Touch</span>
      </h1>
      <p className="text-sm text-[#6e5f52] mb-10">
        Have a question about a design, collaboration, or our 3D Studio? Reach
        out to us anytime.
      </p>

      <div className="grid sm:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-[#fffdf9]/80 border border-[#c6a15b]/25 shadow-sm">
          <Mail className="w-5 h-5 text-[#c6a15b] mb-3" />
          <h2 className="font-semibold text-[#2c241d] mb-1">Email</h2>
          <p className="text-sm text-[#6e5f52]">contact@luxemitti.com</p>
        </div>

        <div className="p-6 rounded-2xl bg-[#fffdf9]/80 border border-[#c6a15b]/25 shadow-sm">
          <MapPin className="w-5 h-5 text-[#c6a15b] mb-3" />
          <h2 className="font-semibold text-[#2c241d] mb-1">Studio</h2>
          <p className="text-sm text-[#6e5f52]">Madhya Pradesh, India</p>
        </div>
      </div>
    </main>
  );
}