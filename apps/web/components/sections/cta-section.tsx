import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function CTASection() {
  return (
    <section className="section">
      <div className="container">
        <div className="relative overflow-hidden rounded-2xl border border-[#7c74ff]/25 bg-gradient-to-br from-[#191d33] via-[#131726] to-[#111520] px-6 py-16 text-center sm:px-12">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-60 w-[520px] -translate-x-1/2 rounded-full bg-[#7c74ff]/20 blur-[90px]" />

          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#b8b3ff]">
              Your journey starts here
            </p>

            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-[#f3f4f8] sm:text-4xl">
              Stop collecting tutorials. Start building real projects.
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#98a2b3]">
              Choose your learning path, push real code to GitHub, and graduate with work you can confidently showcase.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/internship" className="primary-button">
                Explore internships
                <ArrowRight size={17} />
              </Link>
              <Link href="/verify" className="secondary-button">
                Verify a certificate
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
