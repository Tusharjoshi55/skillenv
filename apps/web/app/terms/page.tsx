import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-[70vh] bg-[#0a0d14] py-16">
        <div className="container max-w-3xl space-y-5 text-sm leading-7 text-[#98a2b3]">
          <h1 className="text-3xl font-bold text-[#f3f4f8]">Terms &amp; Conditions</h1>
          <p>Effective date: December 31, 2026</p>
          <p>By enrolling in a SkillEnv internship, you agree to submit original work in your daily tasks and final GitHub repository. Plagiarized or fraudulent submissions may result in certificate revocation.</p>
          <p>Certification fees (currently ₹99 under the New Year Offer) are verified via submitted UPI transaction references (UTR). Once verified, your personalized Offer Letter is issued and enrollment begins immediately.</p>
          <p>Completion certificates are issued only after required milestones, final project documentation, and GitHub repository evaluation criteria are satisfied.</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
