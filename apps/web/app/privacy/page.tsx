import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-[70vh] bg-[#0a0d14] py-16">
        <div className="container max-w-3xl space-y-5 text-sm leading-7 text-[#98a2b3]">
          <h1 className="text-3xl font-bold text-[#f3f4f8]">Privacy Policy</h1>
          <p>Effective date: December 31, 2026</p>
          <p>SkillEnv collects only the information required to run your internship workspace: your name, email address, optional GitHub username/token for Code Lab pushes, task submissions, and payment verification references (UTR).</p>
          <p>We never sell your personal information or expose private access tokens in API responses. You can update your profile or request removal anytime via support@skillenv.in.</p>
          <p>Issued certificates store only your name, internship title, duration, dates, and verification ID so employers can verify authenticity at /verify.</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
