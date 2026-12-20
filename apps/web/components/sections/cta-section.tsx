
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function CTASection() {
  return (
    <section className="section">
      <div className="container">
        <div className="overflow-hidden rounded-2xl bg-[#242044] px-6 py-16 text-center sm:px-12">

          <p className="text-sm font-semibold uppercase tracking-widest text-[#BEB7FF]">
            Your journey starts here
          </p>

          <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            Stop collecting tutorials.
            Start building real projects.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#D0CEE0]">
            Choose your learning path, complete practical tasks
            and create work you can confidently showcase.
          </p>

          <Link
            href="/internships"
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-bold text-[#242044] transition hover:bg-[#F0EEFF]"
          >
            Explore internships
            <ArrowRight size={18} />
          </Link>

        </div>
      </div>
    </section>
  );
}
