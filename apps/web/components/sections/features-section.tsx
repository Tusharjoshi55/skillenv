
import {
  BookOpenCheck,
  CalendarCheck,
  FolderGit2,
  ShieldCheck,
  MessageSquareText,
  ChartNoAxesCombined,
} from "lucide-react";

import SectionHeading from "../common/section-heading";

const features = [
  {
    icon: BookOpenCheck,
    title: "Structured learning notes",
    description:
      "Organized learning material with examples and practical explanations.",
  },
  {
    icon: CalendarCheck,
    title: "Daily tasks",
    description:
      "A clear daily learning plan with tasks and completion tracking.",
  },
  {
    icon: FolderGit2,
    title: "Real-world projects",
    description:
      "Build portfolio-ready projects and submit your GitHub repository.",
  },
  {
    icon: ShieldCheck,
    title: "Verifiable credentials",
    description:
      "Receive a credential after meeting all defined evaluation criteria.",
  },
  {
    icon: MessageSquareText,
    title: "Project feedback",
    description:
      "Get actionable feedback on your implementation and documentation.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Progress tracking",
    description:
      "Track daily activities, milestone completion and project progress.",
  },
];

export default function FeaturesSection() {
  return (
    <section id="about" className="section">
      <div className="container">

        <SectionHeading
          eyebrow="Why SkillForge"
          title="Everything you need to build practical skills"
          description="We focus on measurable learning outcomes, meaningful projects and transparent evaluation."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="card p-6 transition hover:border-[#C9C4FF]"
              >
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#F0EEFF] text-[var(--primary)]">
                  <Icon size={22} />
                </div>

                <h3 className="text-base font-bold">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[var(--secondary)]">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
