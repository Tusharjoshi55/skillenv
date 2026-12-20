
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";

import HeroSection from "@/components/sections/hero-section";
import InternshipSection from "@/components/sections/internship-section";
import ProcessSection from "@/components/sections/process-section";
import FeaturesSection from "@/components/sections/features-section";
import CTASection from "@/components/sections/cta-section";

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main>
        <HeroSection />
        <InternshipSection />
        <ProcessSection />
        <FeaturesSection />
        <CTASection />
      </main>

      <Footer />
    </>
  );
}
