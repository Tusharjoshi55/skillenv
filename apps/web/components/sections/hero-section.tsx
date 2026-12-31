import Link from "next/link";
import { ArrowRight, CheckCircle2, Code2, Rocket, Sparkles, Trophy } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-[var(--border)] bg-[#090b10]">
      <div className="pointer-events-none absolute -top-36 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-[#7c74ff]/20 blur-[120px]" />

      <div className="container relative grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#7c74ff]/30 bg-[#7c74ff]/10 px-4 py-1.5 text-xs font-semibold text-[#b8b3ff]">
            <Sparkles size={13} />
            Industry-ready virtual internships
          </div>

          <h1 className="max-w-[650px] text-4xl font-extrabold leading-[1.08] tracking-[-1.8px] text-[#f4f5f8] sm:text-5xl lg:text-[60px]">
            Don&apos;t just learn skills.
            <span className="mt-1 block bg-gradient-to-r from-[#a7a1ff] via-[#7c74ff] to-[#38bdf8] bg-clip-text text-transparent">
              Build proof of them.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-[var(--secondary)]">
            Pick a track, watch structured video lessons, ship daily coding tasks, get an official offer letter, and earn a GitHub-verified certificate employers can trust.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/internship" className="primary-button">
              Explore internships
              <ArrowRight size={18} />
            </Link>
            <Link href="/verify" className="secondary-button">
              Verify certificate
            </Link>
          </div>

          <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3">
            {["Official offer letter", "Video courses + tasks", "GitHub-verified certificate"].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm text-[var(--secondary)]">
                <CheckCircle2 size={16} className="text-emerald-400" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 rounded-[32px] bg-[#7c74ff]/15 blur-2xl" />
          <div className="relative rounded-2xl border border-[#2a2f42] bg-[#12151f]/95 p-6 shadow-2xl backdrop-blur sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#f4f5f8]">Your learning workspace</p>
                <p className="mt-1 text-xs text-[var(--secondary)]">Java Backend Development · 30 Days</p>
              </div>
              <div className="rounded-xl bg-[#7c74ff]/15 p-3 text-[#a7a1ff]">
                <Code2 size={22} />
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-[#232735] bg-[#0d1017] p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#f4f5f8]">Overall progress</span>
                <span className="text-sm font-bold text-[#a7a1ff]">65%</span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#232735]">
                <div className="h-full w-[65%] rounded-full bg-gradient-to-r from-[#7c74ff] to-[#38bdf8]" />
              </div>
              <p className="mt-3 text-xs text-[var(--secondary)]">13 of 20 practical assignments approved</p>
            </div>

            <div className="mt-4 space-y-3">
              {[
                { icon: CheckCircle2, color: "text-emerald-400", title: "Offer Letter Issued", sub: "Personalized PDF/HTML ready", badge: "Done", badgeCls: "text-emerald-400" },
                { icon: Rocket, color: "text-[#a7a1ff]", title: "Build Spring Boot REST API", sub: "Video module + GitHub task", badge: "Active", badgeCls: "text-[#a7a1ff]" },
                { icon: Trophy, color: "text-amber-400", title: "GitHub Analysis & Certificate", sub: "Verified credential ID", badge: "Next", badgeCls: "text-[var(--secondary)]" },
              ].map((row) => {
                const Icon = row.icon;
                return (
                  <div key={row.title} className="flex items-center gap-3 rounded-xl border border-[#232735] bg-[#0d1017]/80 p-4">
                    <Icon size={20} className={row.color} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#f4f5f8]">{row.title}</p>
                      <p className="text-xs text-[var(--secondary)]">{row.sub}</p>
                    </div>
                    <span className={`text-xs font-semibold ${row.badgeCls}`}>{row.badge}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
