"use client";

import { useState } from "react";
import { Award, BookOpen, Code2, FileBadge, PlayCircle, X } from "lucide-react";

const steps = [
  {
    icon: BookOpen,
    title: "1. Enroll & Get Offer Letter",
    desc: "Sign in with Google, pay the ₹99 New Year offer certification fee via UPI QR, and download your official personalized internship Offer Letter.",
  },
  {
    icon: PlayCircle,
    title: "2. Watch Video Courses & Read Notes",
    desc: "Follow day-by-day study material, PDF notes, curated links, and embedded video lessons right inside your student dashboard.",
  },
  {
    icon: Code2,
    title: "3. Code & Auto-Push to GitHub",
    desc: "Use the built-in Code Lab to write solutions and push directly to your one-time connected GitHub repo while performance is tracked automatically.",
  },
  {
    icon: Award,
    title: "4. Automated GitHub Review & Certificate",
    desc: "Complete your milestones and final project. Our analyzer verifies your GitHub repository and unlocks your publicly verifiable certificate.",
  },
];

export default function CoursePreviewButton({
  title = "Preview how it works",
}: {
  title?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#1f2636] bg-[#111520] px-4 py-2.5 text-sm font-semibold text-[#e2e8f0] hover:border-[#7c74ff]/50"
      >
        <PlayCircle size={16} className="text-[#a7a1ff]" />
        {title}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl border border-[#1f2636] bg-[#111520] p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-[#1f2636] pb-4">
              <div className="flex items-center gap-2">
                <FileBadge size={20} className="text-[#a7a1ff]" />
                <h2 className="text-lg font-bold text-[#f3f4f8]">
                  Program Preview — How SkillEnv Works
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-[#98a2b3] hover:bg-[#161b29]"
                aria-label="Close preview"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {steps.map((s) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.title}
                    className="flex items-start gap-3 rounded-xl border border-[#1f2636] bg-[#0d111a] p-4"
                  >
                    <div className="rounded-lg bg-[#7c74ff]/15 p-2 text-[#a7a1ff]">
                      <Icon size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#f3f4f8]">{s.title}</p>
                      <p className="mt-1 text-xs leading-5 text-[#98a2b3]">{s.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-5 w-full rounded-xl bg-[#7c74ff] py-2.5 text-sm font-semibold text-white hover:bg-[#675ef2]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
