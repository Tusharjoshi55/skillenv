
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Trophy,
  Rocket,
} from "lucide-react";

export default function HeroSection() {
  return (
    <section className="overflow-hidden bg-white">
      <div className="container grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">

        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#E5E1FF] bg-[#F4F2FF] px-4 py-2 text-xs font-semibold text-[var(--primary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
            Learn through real-world experience
          </div>

          <h1 className="max-w-[650px] text-4xl font-extrabold leading-[1.15] tracking-[-2px] sm:text-5xl lg:text-[60px]">
            Don't just learn skills.
            <span className="block text-[var(--primary)]">
              Build proof of them.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-[var(--secondary)]">
            Follow structured internships, complete daily
            challenges, build industry-relevant projects and
            demonstrate what you can actually do.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/internships" className="primary-button">
              Explore internships
              <ArrowRight size={18} />
            </Link>

            <Link href="/#how-it-works" className="secondary-button">
              How it works
            </Link>
          </div>

          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3">
            {[
              "Structured learning",
              "Real projects",
              "Verified credentials",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 text-sm text-[var(--secondary)]"
              >
                <CheckCircle2
                  size={17}
                  className="text-green-600"
                />
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-5 rounded-[35px] bg-[#EFEDFF] blur-2xl" />

          <div className="relative rounded-2xl border border-[var(--border)] bg-white p-5 shadow-xl sm:p-7">

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">
                  Your learning journey
                </p>
                <p className="mt-1 text-xs text-[var(--secondary)]">
                  Java Backend Internship
                </p>
              </div>

              <div className="rounded-xl bg-[#F0EEFF] p-3 text-[var(--primary)]">
                <Code2 size={22} />
              </div>
            </div>

            <div className="mt-7 rounded-xl bg-[#F8F9FC] p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">
                  Overall progress
                </span>
                <span className="text-sm font-bold text-[var(--primary)]">
                  65%
                </span>
              </div>

              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#E5E7EB]">
                <div className="h-full w-[65%] rounded-full bg-[var(--primary)]" />
              </div>

              <p className="mt-3 text-xs text-[var(--secondary)]">
                13 of 20 learning tasks completed
              </p>
            </div>

            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-4">
                <CheckCircle2 className="text-green-600" />
                <div className="flex-1">
                  <p className="text-sm font-semibold">
                    Java fundamentals
                  </p>
                  <p className="text-xs text-[var(--secondary)]">
                    Learning completed
                  </p>
                </div>
                <span className="text-xs font-semibold text-green-600">
                  Done
                </span>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-4">
                <Rocket className="text-[var(--primary)]" />
                <div className="flex-1">
                  <p className="text-sm font-semibold">
                    Build REST API
                  </p>
                  <p className="text-xs text-[var(--secondary)]">
                    Current task
                  </p>
                </div>
                <span className="text-xs font-semibold text-[var(--primary)]">
                  Today
                </span>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-4">
                <Trophy className="text-amber-500" />
                <div className="flex-1">
                  <p className="text-sm font-semibold">
                    Final project
                  </p>
                  <p className="text-xs text-[var(--secondary)]">
                    Upcoming milestone
                  </p>
                </div>
                <span className="text-xs text-[var(--secondary)]">
                  Locked
                </span>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-[#F4F2FF] p-4">
              <p className="text-sm font-semibold text-[var(--primary)]">
                Every task brings you closer to real skills.
              </p>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
