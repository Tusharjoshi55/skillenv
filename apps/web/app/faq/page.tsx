import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

const faqs = [
  {
    q: "How do I receive my Internship Offer Letter?",
    a: "Sign in with your Google account (or email), select your internship track, complete the certification fee payment via UPI, and submit your UTR. Once verified, your personalized Offer Letter unlocks immediately under Dashboard → Offer Letter.",
  },
  {
    q: "How does the certificate fee work?",
    a: "During our New Year Offer, the certification fee is ₹99 (regularly ₹499). This covers offer letter issuance, automated GitHub analysis, project review, and permanent public certificate verification.",
  },
  {
    q: "How is my certificate verified by employers?",
    a: "Every issued certificate gets a unique ID (e.g. SKV-2026-XXXXXX). Anyone can verify it at /verify.",
  },
  {
    q: "Do I need to install software to write code?",
    a: "No. After signing in, open Dashboard → Code Lab to write code, connect your GitHub account once, and push directly to your repository.",
  },
];

export default function FaqPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-[70vh] bg-[#0a0d14] py-16">
        <div className="container max-w-3xl space-y-6">
          <h1 className="text-3xl font-bold text-[#f3f4f8]">Frequently Asked Questions</h1>
          <div className="space-y-4">
            {faqs.map((item) => (
              <div key={item.q} className="rounded-2xl border border-[#1f2636] bg-[#111520] p-6">
                <h2 className="font-semibold text-[#f3f4f8]">{item.q}</h2>
                <p className="mt-2 text-sm leading-7 text-[#98a2b3]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
