import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { Mail, MapPin, Clock3 } from "lucide-react";

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-[70vh] bg-[#0a0d14] py-16">
        <div className="container max-w-3xl space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-[#f3f4f8]">Contact Support</h1>
            <p className="mt-2 text-sm text-[#98a2b3]">
              Need help with payment verification, offer letters, GitHub connection, or certificates? Reach out anytime.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#1f2636] bg-[#111520] p-5">
              <Mail size={20} className="text-[#a7a1ff]" />
              <p className="mt-3 text-sm font-semibold text-[#f3f4f8]">Email</p>
              <p className="mt-1 text-xs text-[#98a2b3]">support@skillenv.in</p>
            </div>
            <div className="rounded-2xl border border-[#1f2636] bg-[#111520] p-5">
              <Clock3 size={20} className="text-[#a7a1ff]" />
              <p className="mt-3 text-sm font-semibold text-[#f3f4f8]">Response Time</p>
              <p className="mt-1 text-xs text-[#98a2b3]">Within 24 hours</p>
            </div>
            <div className="rounded-2xl border border-[#1f2636] bg-[#111520] p-5">
              <MapPin size={20} className="text-[#a7a1ff]" />
              <p className="mt-3 text-sm font-semibold text-[#f3f4f8]">Platform</p>
              <p className="mt-1 text-xs text-[#98a2b3]">Remote · India</p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
