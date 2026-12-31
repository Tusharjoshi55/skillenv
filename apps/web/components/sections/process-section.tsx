
import {
  BookOpen,
  ClipboardCheck,
  Code2,
  Award,
} from "lucide-react";

import SectionHeading from "../common/section-heading";

const steps = [
  {
    number: "01",
    title: "Choose your internship",
    description:
      "Select your domain, difficulty level and learning duration.",
    icon: BookOpen,
  },
  {
    number: "02",
    title: "Complete daily tasks",
    description:
      "Study structured notes, solve coding challenges and complete assignments.",
    icon: ClipboardCheck,
  },
  {
    number: "03",
    title: "Build your project",
    description:
      "Apply your knowledge by creating a real-world project and submitting your work.",
    icon: Code2,
  },
  {
    number: "04",
    title: "Get your achievement",
    description:
      "Pass the evaluation criteria and receive a verifiable completion credential.",
    icon: Award,
  },
];

export default function ProcessSection() {
  return (
    <section
      id="how-it-works"
      className="section border-y border-[var(--border)] bg-[#0d1017]"
    >
      <div className="container">

        <SectionHeading
          eyebrow="Simple learning journey"
          title="From learning to proving your skills"
          description="A structured process that takes you from beginner knowledge to a practical project and documented achievement."
          centered
        />

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="rounded-xl border border-[var(--border)] bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[var(--primary)]">
                    {step.number}
                  </span>

                  <div className="rounded-xl bg-[#F0EEFF] p-3 text-[var(--primary)]">
                    <Icon size={22} />
                  </div>
                </div>

                <h3 className="mt-6 text-lg font-bold">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[var(--secondary)]">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
