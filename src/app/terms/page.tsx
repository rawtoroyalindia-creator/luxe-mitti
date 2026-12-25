export default function TermsPage() {
  return (
    <main className="max-w-4xl mx-auto px-6 py-16 text-[#2c241d]">
      <h1
        className="text-4xl font-semibold mb-6"
        style={{ fontFamily: "var(--font-playfair), serif" }}
      >
        Terms &amp; <span className="text-[#c6a15b]">Conditions</span>
      </h1>
      <p className="text-sm text-[#6e5f52] mb-8">
        Last updated: December 2026
      </p>

      <div className="space-y-6 text-sm leading-relaxed text-[#4a3f35]">
        <section>
          <h2 className="text-lg font-semibold text-[#2c241d] mb-2">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using Luxe Mitti, you agree to comply with these
            Terms &amp; Conditions. If you do not agree, please do not use the
            website.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#2c241d] mb-2">
            2. User Accounts
          </h2>
          <p>
            You are responsible for maintaining the confidentiality of your
            account credentials and for all activities that occur under your
            account.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#2c241d] mb-2">
            3. Intellectual Property
          </h2>
          <p>
            All interior design visuals, prompts, branding, and content
            displayed on Luxe Mitti are protected and may not be redistributed
            without permission.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-[#2c241d] mb-2">
            4. Changes to Terms
          </h2>
          <p>
            We may update these terms from time to time. Continued use of the
            website after any updates constitutes acceptance of the new terms.
          </p>
        </section>
      </div>
    </main>
  );
}