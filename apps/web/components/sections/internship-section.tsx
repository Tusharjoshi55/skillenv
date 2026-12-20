
import Link from "next/link";
import {
  ArrowRight,
  Code2,
  Globe,
  BrainCircuit,
  Clock3,
  BarChart3,
} from "lucide-react";

import SectionHeading from "../common/section-heading";
import {internships} from "@/data/internships";

const icons = [Code2, Globe, BrainCircuit];

export default function InternshipSection() {
  return (
    <section className="section">
      <div className="container">

        <div className="flex flex-wrap items-end justify-between gap-5">
          <SectionHeading
            eyebrow="Explore opportunities"
            title="Choose your learning path"
            description="Select a structured internship, learn practical skills and build a project that demonstrates your abilities."
          />

          <Link
            href="/internships"
            className="mb-10 flex items-center gap-2 text-sm font-semibold text-[var(--primary)]"
          >
            View all internships
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {internships.map((internship, index) => {
            const Icon = icons[index];

            return (
              <article
                key={internship.id}
                className="card flex flex-col p-6 transition duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0EEFF] text-[var(--primary)]">
                    <Icon size={24} />
                  </div>

                  <span className="rounded-full bg-[#F4F2FF] px-3 py-1.5 text-xs font-semibold text-[var(--primary)]">
                    {internship.difficulty}
                  </span>
                </div>

                <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                  {internship.category}
                </p>

                <h3 className="mt-2 text-xl font-bold">
                  {internship.title}
                </h3>

                <p className="mt-3 min-h-[72px] text-sm leading-7 text-[var(--secondary)]">
                  {internship.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm text-[var(--secondary)]">
                  <Clock3 size={16} />
                  {internship.duration}
                  <span className="mx-1">·</span>
                  <BarChart3 size={16} />
                  {internship.difficulty}
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {internship.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-[var(--border)] bg-[#FAFAFC] px-2.5 py-1.5 text-xs text-[var(--secondary)]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="mt-7 border-t border-[var(--border)] pt-5">
                  <p className="mb-4 text-xs text-[var(--secondary)]">
                    {internship.price}
                  </p>

                  <Link
                    href={`/internships/${internship.id}`}
                    className="flex items-center justify-between text-sm font-semibold text-[var(--primary)]"
                  >
                    View internship
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

      </div>
    </section>
  );
}
