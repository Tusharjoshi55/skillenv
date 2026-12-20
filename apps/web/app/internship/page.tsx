
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  Code2,
  BrainCircuit,
  Globe,
} from "lucide-react";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { internships } from "@/data/internships";

export const metadata: Metadata = {
  title: "Explore Internships",
  description: "Explore structured, project-based internships on SkillForge.",
};

const icons = [Code2, Globe, BrainCircuit];

export default function InternshipsPage() {
  return (
    <>
      <Navbar />

      <main>
        <section className="border-b border-[var(--border)] bg-white py-16">
          <div className="container">
            <p className="text-sm font-bold text-[var(--primary)]">
              EXPLORE INTERNSHIPS
            </p>

            <h1 className="mt-4 max-w-2xl text-4xl font-extrabold tracking-tight sm:text-5xl">
              Find your path.
              <span className="block text-[var(--primary)]">
                Build your future.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--secondary)]">
              Choose a learning path, complete structured daily
              tasks and develop a project that demonstrates your skills.
            </p>
          </div>
        </section>

        <section className="section">
          <div className="container">

            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">
                  Available internships
                </h2>
                <p className="mt-1 text-sm text-[var(--secondary)]">
                  Explore our current learning programs.
                </p>
              </div>

              <span className="text-sm text-[var(--secondary)]">
                {internships.length} programs
              </span>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {internships.map((item, index) => {
                const Icon = icons[index];

                return (
                  <article key={item.id} className="card p-6">
                    <div className="flex justify-between">
                      <div className="rounded-xl bg-[#F0EEFF] p-3 text-[var(--primary)]">
                        <Icon size={24} />
                      </div>

                      <span className="h-fit rounded-full bg-[#F0EEFF] px-3 py-1.5 text-xs font-semibold text-[var(--primary)]">
                        {item.difficulty}
                      </span>
                    </div>

                    <p className="mt-6 text-xs font-bold uppercase tracking-wide text-[var(--primary)]">
                      {item.category}
                    </p>

                    <h3 className="mt-2 text-xl font-bold">
                      {item.title}
                    </h3>

                    <p className="mt-3 min-h-20 text-sm leading-7 text-[var(--secondary)]">
                      {item.description}
                    </p>

                    <div className="mt-5 flex items-center gap-2 text-sm text-[var(--secondary)]">
                      <Clock3 size={16} />
                      {item.duration}
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {item.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-[var(--border)] px-2.5 py-1.5 text-xs text-[var(--secondary)]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <Link
                      href={`/internships/${item.id}`}
                      className="mt-7 flex items-center justify-between border-t border-[var(--border)] pt-5 text-sm font-semibold text-[var(--primary)]"
                    >
                      Explore program
                      <ArrowRight size={17} />
                    </Link>
                  </article>
                );
              })}
            </div>

          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
