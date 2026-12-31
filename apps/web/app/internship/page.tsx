"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock3, Search } from "lucide-react";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import CoursePreviewButton from "@/components/common/course-preview-button";
import { getApiErrorMessage } from "@/lib/api";
import { getInternshipIcon } from "@/lib/internship-icon";
import { getInternships } from "@/lib/platform-api";
import type { InternshipResponse } from "@/types/internship";

export default function InternshipsPage() {
  const [internships, setInternships] = useState<InternshipResponse[]>([]);
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setError("");
      getInternships({
        search: search.trim() || undefined,
        difficulty: difficulty || undefined,
      })
        .then((data) => {
          if (active) setInternships(data);
        })
        .catch((err) => {
          if (active) setError(getApiErrorMessage(err));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 250);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, difficulty]);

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
              Choose a learning path, complete structured daily tasks and
              develop a project that demonstrates your skills.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <CoursePreviewButton title="Preview how it works" />
              <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                New Year Offer · Certificate at ₹99 (was ₹499)
              </span>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">Available internships</h2>
                <p className="mt-1 text-sm text-[var(--secondary)]">
                  Explore our current learning programs.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-white px-3">
                  <Search size={16} className="text-[var(--muted)]" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search internships..."
                    className="py-2 text-sm outline-none"
                  />
                </div>

                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none"
                >
                  <option value="">All levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>

                <span className="text-sm text-[var(--secondary)]">
                  {internships.length} programs
                </span>
              </div>
            </div>

            {loading ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="card h-80 animate-pulse bg-white p-6" />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                {error}
              </div>
            ) : internships.length === 0 ? (
              <div className="rounded-xl border border-[var(--border)] bg-white p-10 text-center text-sm text-[var(--secondary)]">
                No internships matched your filters.
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {internships.map((item) => {
                  const Icon = getInternshipIcon(item.icon);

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

                      <h3 className="mt-2 text-xl font-bold">{item.title}</h3>

                      <p className="mt-3 min-h-20 text-sm leading-7 text-[var(--secondary)]">
                        {item.description}
                      </p>

                      <div className="mt-5 flex items-center justify-between text-sm text-[var(--secondary)]">
                        <span className="flex items-center gap-2">
                          <Clock3 size={16} />
                          {item.duration}
                        </span>
                        <span>
                          <span className="mr-1.5 text-xs line-through text-[#667085]">₹499</span>
                          <strong className="text-emerald-400">₹{item.certificationFee}</strong>
                        </span>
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
            )}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <CoursePreviewButton title="Preview how it works" />
              <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                New Year Offer · Certificate at ₹99 (was ₹499)
              </span>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
