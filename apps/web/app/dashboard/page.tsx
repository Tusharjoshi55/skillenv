"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Code2,
  Flag,
  Loader2,
} from "lucide-react";

import { getApiErrorMessage } from "@/lib/api";
import { getDashboard } from "@/lib/platform-api";
import type { DashboardResponse } from "@/types/internship";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getDashboard()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-8 text-sm text-[#667085]">
        <Loader2 size={20} className="animate-spin text-[#635BDB]" />
        Loading dashboard...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error || "Unable to load dashboard."}
        </div>
      </div>
    );
  }

  const current = data.currentInternship;

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[#98a2b3]">
            {new Date(`${data.today}T00:00:00`).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#171923] sm:text-3xl">
            Welcome back, {data.studentName}!
          </h1>
          <p className="mt-2 text-sm text-[#667085]">
            Continue learning and make progress toward your goals.
          </p>
        </div>

        <Link
          href={data.hasActiveInternship ? "/dashboard/tasks" : "/internship"}
          className="inline-flex items-center gap-2 rounded-xl bg-[#635BDB] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5148C7]"
        >
          {data.hasActiveInternship ? "Continue Learning" : "Explore Internships"}
          <ArrowRight size={17} />
        </Link>
      </div>

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {data.dashboardStats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-2xl border border-[#EAECF0] bg-white p-5"
          >
            <p className="text-sm text-[#667085]">{stat.title}</p>
            <h2 className="mt-3 text-2xl font-bold text-[#171923]">
              {stat.value}
            </h2>
            <p className="mt-1 text-xs text-[#98A2B3]">{stat.description}</p>
          </div>
        ))}
      </section>

      {/* Current internship */}
      {current ? (
        <section className="rounded-2xl border border-[#EAECF0] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#635BDB]">
                CURRENT INTERNSHIP
              </p>
              <h2 className="mt-2 text-xl font-bold text-[#171923]">
                {current.title}
              </h2>
              <p className="mt-1 text-sm text-[#667085]">
                {current.difficulty} · {current.duration} ·{" "}
                {current.skills.join(", ")}
              </p>
            </div>

            <span className="rounded-full bg-[#ECFDF3] px-3 py-1 text-xs font-semibold text-[#16A34A]">
              {current.status === "ACTIVE" ? "Active" : current.status}
            </span>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-medium text-[#344054]">
                Internship progress
              </span>
              <span className="font-semibold text-[#635BDB]">
                {current.progressPercent}%
              </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-[#EAECF0]">
              <div
                className="h-full rounded-full bg-[#635BDB] transition-all"
                style={{ width: `${current.progressPercent}%` }}
              />
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <BookOpen className="text-[#635BDB]" size={20} />
              <div>
                <p className="text-xs text-[#667085]">Duration</p>
                <p className="text-sm font-semibold">{current.duration}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <CalendarDays className="text-[#635BDB]" size={20} />
              <div>
                <p className="text-xs text-[#667085]">Current Day</p>
                <p className="text-sm font-semibold">
                  Day {current.currentDay}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Flag className="text-[#635BDB]" size={20} />
              <div>
                <p className="text-xs text-[#667085]">Milestones</p>
                <p className="text-sm font-semibold">
                  {current.completedMilestones} of {current.totalMilestones}{" "}
                  completed
                </p>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-8 text-center">
          <h2 className="text-lg font-bold text-[#171923]">
            No active internship yet
          </h2>
          <p className="mt-2 text-sm text-[#667085]">
            Choose a track from the catalog to unlock your daily lessons, tasks, milestones, and projects.
          </p>
          <Link
            href="/internship"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#635BDB] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5148C7]"
          >
            Browse Internships
            <ArrowRight size={17} />
          </Link>
        </section>
      )}

      {/* Everything Needed to Complete the Internship */}
      {data.hasActiveInternship && (
        <section className="rounded-2xl border border-[#1f2636] bg-[#111520] p-6">
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#a7a1ff]">
              Roadmap
            </p>
            <h2 className="mt-1 text-lg font-bold text-[#f3f4f8]">
              Everything you need to complete this internship
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "1. Watch Videos & Study Material", desc: "Read daily notes & watch video modules", href: "/dashboard/internship" },
              { title: "2. Code & Push to GitHub", desc: "Use built-in Code Lab with one-time GitHub connect", href: "/dashboard/code" },
              { title: "3. Complete Daily Tasks", desc: "Submit practical assignment repositories", href: "/dashboard/tasks" },
              { title: "4. Clear All Milestones", desc: "Pass stage reviews to unlock the capstone", href: "/dashboard/milestones" },
              { title: "5. Download Offer Letter", desc: "Access your personalized official offer letter", href: "/dashboard/offer-letter" },
              { title: "6. Analyze GitHub & Claim Certificate", desc: "Automated GitHub evaluation + verified ID", href: "/dashboard/certificate" },
            ].map((step) => (
              <Link
                key={step.href}
                href={step.href}
                className="group rounded-xl border border-[#1f2636] bg-[#0d111a] p-4 transition hover:border-[#7c74ff]/50"
              >
                <p className="text-sm font-semibold text-[#f3f4f8] group-hover:text-[#b8b3ff]">
                  {step.title}
                </p>
                <p className="mt-1 text-xs text-[#98a2b3]">{step.desc}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Tasks and milestones */}
      {data.hasActiveInternship && (
        <section className="grid gap-6 xl:grid-cols-2">
          <div className="rounded-2xl border border-[#EAECF0] bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-bold text-[#171923]">Recent Tasks</h2>
              <Link
                href="/dashboard/tasks"
                className="text-sm font-semibold text-[#635BDB]"
              >
                View all
              </Link>
            </div>

            {data.recentTasks.length === 0 ? (
              <p className="text-sm text-[#667085]">No tasks assigned yet.</p>
            ) : (
              <div className="space-y-4">
                {data.recentTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 border-b border-[#F2F4F7] pb-4 last:border-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="rounded-xl bg-[#F0EFFF] p-3 text-[#635BDB]">
                        <Code2 size={19} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#171923]">
                          {task.title}
                        </p>
                        <p className="mt-1 text-xs text-[#667085]">
                          {task.day} · {task.category}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 text-xs font-medium text-[#667085]">
                      {task.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#EAECF0] bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-bold text-[#171923]">Milestone Progress</h2>
              <Link
                href="/dashboard/milestones"
                className="text-sm font-semibold text-[#635BDB]"
              >
                View all
              </Link>
            </div>

            {data.milestones.length === 0 ? (
              <p className="text-sm text-[#667085]">No milestones defined yet.</p>
            ) : (
              <div className="space-y-5">
                {data.milestones.map((milestone) => (
                  <div key={milestone.id} className="flex items-center gap-3">
                    {milestone.status === "Completed" ? (
                      <CheckCircle2 className="shrink-0 text-[#16A34A]" />
                    ) : milestone.status === "In Progress" ? (
                      <Clock3 className="shrink-0 text-[#635BDB]" />
                    ) : (
                      <div className="h-5 w-5 shrink-0 rounded-full border-2 border-[#D0D5DD]" />
                    )}

                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[#344054]">
                        {milestone.title}
                      </p>
                      <p className="mt-1 text-xs text-[#667085]">
                        {milestone.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
