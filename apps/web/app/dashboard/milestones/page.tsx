"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock3,
  FileCheck,
  Flag,
  Loader2,
  LockKeyhole,
  Send,
  Target,
  XCircle,
} from "lucide-react";

import { getApiErrorMessage } from "@/lib/api";
import { getMilestonesWorkspace, submitMilestone } from "@/lib/platform-api";
import type {
  MilestoneStatusLabel,
  MilestoneWorkspaceResponse,
} from "@/types/internship";

export default function MilestonesPage() {
  const [workspace, setWorkspace] = useState<MilestoneWorkspaceResponse | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [notEnrolled, setNotEnrolled] = useState(false);

  const loadMilestones = useCallback(async () => {
    setError("");
    try {
      const data = await getMilestonesWorkspace();
      setWorkspace(data);
      setExpandedId((current) => current ?? data.milestones[0]?.id ?? null);
    } catch (err) {
      const msg = getApiErrorMessage(err);
      if (msg.toLowerCase().includes("no active internship")) {
        setNotEnrolled(true);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadMilestones();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadMilestones]);

  async function handleSubmitMilestone(milestoneId: number) {
    setSubmittingId(milestoneId);
    setError("");
    setMessage("");
    try {
      await submitMilestone(milestoneId);
      setMessage("Milestone submitted for mentor review.");
      await loadMilestones();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmittingId(null);
    }
  }

  function getStatusStyle(status: MilestoneStatusLabel) {
    switch (status) {
      case "Completed":
        return "bg-[#ECFDF3] text-[#16A34A]";
      case "In Progress":
        return "bg-[#F0EFFF] text-[#635BDB]";
      case "Under Review":
        return "bg-[#EFF8FF] text-[#1570EF]";
      case "Rejected":
        return "bg-[#FEF3F2] text-[#D92D20]";
      case "Locked":
        return "bg-[#F2F4F7] text-[#667085]";
      default:
        return "bg-[#FFF7ED] text-[#C2410C]";
    }
  }

  function StatusIcon({ status }: { status: MilestoneStatusLabel }) {
    if (status === "Completed") return <CheckCircle2 size={19} className="text-[#16A34A]" />;
    if (status === "Locked") return <LockKeyhole size={18} className="text-[#98A2B3]" />;
    if (status === "Rejected") return <XCircle size={19} className="text-[#D92D20]" />;
    if (status === "Under Review") return <FileCheck size={19} className="text-[#1570EF]" />;
    if (status === "In Progress") return <Clock3 size={19} className="text-[#635BDB]" />;
    return <Circle size={19} className="text-[#98A2B3]" />;
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-8 text-sm text-[#667085]">
        <Loader2 size={20} className="animate-spin text-[#635BDB]" />
        Loading milestones...
      </div>
    );
  }

  if (notEnrolled) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <div className="rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-10 text-center">
          <h1 className="text-2xl font-bold text-[#171923]">
            Enroll to track milestones
          </h1>
          <p className="mt-2 text-sm text-[#667085]">
            Join an internship program to unlock milestones and track your progress.
          </p>
          <Link
            href="/internship"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#635BDB] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5148C7]"
          >
            Explore Internships
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="p-8">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error || "Unable to load milestones."}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">
      <div>
        <p className="text-sm font-medium text-[#635BDB]">
          INTERNSHIP TRACKING
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[#171923] sm:text-3xl">
          Milestones
        </h1>
        <p className="mt-2 text-sm text-[#667085]">
          Track your internship stages and understand what you need to complete next.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* Overall progress */}
      <section className="rounded-2xl border border-[#EAECF0] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase text-[#635BDB]">
              {workspace.internshipTitle}
            </p>
            <h2 className="mt-2 text-xl font-bold text-[#171923]">
              Your milestone journey
            </h2>
            <p className="mt-2 text-sm text-[#667085]">
              Complete each milestone to progress through your internship.
            </p>
          </div>

          <div className="text-right">
            <p className="text-3xl font-bold text-[#635BDB]">
              {workspace.overallProgress}%
            </p>
            <p className="text-xs text-[#667085]">Overall progress</p>
          </div>
        </div>

        <div className="mt-6 h-3 overflow-hidden rounded-full bg-[#EAECF0]">
          <div
            className="h-full rounded-full bg-[#635BDB] transition-all"
            style={{ width: `${workspace.overallProgress}%` }}
          />
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-[#F8F9FC] p-4">
            <CheckCircle2 size={20} className="text-[#16A34A]" />
            <p className="mt-2 text-xl font-bold text-[#171923]">
              {workspace.completedMilestones}/{workspace.totalMilestones}
            </p>
            <p className="text-xs text-[#667085]">Completed milestones</p>
          </div>

          <div className="rounded-xl bg-[#F8F9FC] p-4">
            <Target size={20} className="text-[#635BDB]" />
            <p className="mt-2 text-xl font-bold text-[#171923]">
              {workspace.completedRequirements}
            </p>
            <p className="text-xs text-[#667085]">Completed requirements</p>
          </div>

          <div className="rounded-xl bg-[#F8F9FC] p-4">
            <Flag size={20} className="text-[#635BDB]" />
            <p className="mt-2 text-xl font-bold text-[#171923]">
              {workspace.totalMilestones}
            </p>
            <p className="text-xs text-[#667085]">Total milestones</p>
          </div>
        </div>
      </section>

      {/* Milestone cards */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold text-[#171923]">Your Milestones</h2>
          <p className="mt-1 text-sm text-[#667085]">
            Select a milestone to view its requirements and review details.
          </p>
        </div>

        <div className="space-y-4">
          {workspace.milestones.map((milestone) => {
            const expanded = expandedId === milestone.id;
            const canSubmit =
              milestone.status === "In Progress" ||
              milestone.status === "Rejected" ||
              milestone.status === "Pending";

            return (
              <div
                key={milestone.id}
                className="overflow-hidden rounded-2xl border border-[#EAECF0] bg-white"
              >
                <button
                  onClick={() => setExpandedId(expanded ? null : milestone.id)}
                  className="flex w-full items-center gap-4 p-5 text-left sm:p-6"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0EFFF]">
                    <StatusIcon status={milestone.status} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#98A2B3]">
                        MILESTONE {milestone.sequenceOrder}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(milestone.status)}`}
                      >
                        {milestone.status}
                      </span>
                    </div>

                    <h3 className="mt-2 text-sm font-bold text-[#171923] sm:text-base">
                      {milestone.title}
                    </h3>

                    <p className="mt-1 text-xs text-[#667085]">
                      {milestone.duration} · {milestone.completedTasks}/
                      {milestone.requiredTasks} requirements
                    </p>
                  </div>

                  {expanded ? (
                    <ChevronUp size={20} className="shrink-0 text-[#667085]" />
                  ) : (
                    <ChevronDown size={20} className="shrink-0 text-[#667085]" />
                  )}
                </button>

                <div className="px-5 pb-5 sm:px-6">
                  <div className="h-2 overflow-hidden rounded-full bg-[#EAECF0]">
                    <div
                      className="h-full rounded-full bg-[#635BDB]"
                      style={{ width: `${milestone.progress}%` }}
                    />
                  </div>
                  <p className="mt-2 text-right text-xs font-semibold text-[#667085]">
                    {milestone.progress}% completed
                  </p>
                </div>

                {expanded && (
                  <div className="border-t border-[#EAECF0] bg-[#FCFCFD] p-5 sm:p-6">
                    <p className="text-sm leading-7 text-[#667085]">
                      {milestone.description}
                    </p>

                    <div className="mt-6">
                      <h4 className="text-sm font-bold text-[#171923]">
                        Dependencies
                      </h4>
                      {milestone.dependencies.length === 0 ? (
                        <p className="mt-3 text-sm text-[#667085]">
                          No previous milestone required.
                        </p>
                      ) : (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {milestone.dependencies.map((dependency) => (
                            <span
                              key={dependency}
                              className="rounded-lg border border-[#EAECF0] bg-white px-3 py-2 text-xs text-[#475467]"
                            >
                              {dependency}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-6">
                      <h4 className="text-sm font-bold text-[#171923]">
                        Requirements
                      </h4>
                      <div className="mt-4 space-y-3">
                        {milestone.requirements.map((requirement, index) => {
                          const isCompleted = index < milestone.completedTasks;
                          return (
                            <div
                              key={requirement}
                              className="flex items-start gap-3"
                            >
                              <CheckCircle2
                                size={18}
                                className={`mt-0.5 shrink-0 ${
                                  isCompleted
                                    ? "text-[#16A34A]"
                                    : "text-[#D0D5DD]"
                                }`}
                              />
                              <p
                                className={`text-sm ${
                                  isCompleted
                                    ? "text-[#344054]"
                                    : "text-[#667085]"
                                }`}
                              >
                                {requirement}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-6 rounded-xl border border-[#EAECF0] bg-white p-4">
                      <div className="flex items-center gap-2">
                        <FileCheck size={18} className="text-[#635BDB]" />
                        <h4 className="text-sm font-bold text-[#171923]">
                          Submission &amp; Review
                        </h4>
                      </div>

                      <p className="mt-3 text-xs text-[#667085]">
                        Submission status
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#344054]">
                        {milestone.submissionStatus}
                      </p>
                      <p className="mt-3 text-sm leading-6 text-[#667085]">
                        {milestone.reviewMessage}
                      </p>

                      {canSubmit && (
                        <button
                          onClick={() => handleSubmitMilestone(milestone.id)}
                          disabled={submittingId === milestone.id}
                          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#635BDB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5148C7] disabled:opacity-60"
                        >
                          <Send size={15} />
                          {submittingId === milestone.id
                            ? "Submitting..."
                            : "Submit Milestone for Review"}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Eligibility */}
      <section className="rounded-2xl border border-[#DCD9FF] bg-[#F8F7FF] p-6">
        <div className="flex items-start gap-3">
          <Award size={24} className="shrink-0 text-[#635BDB]" />
          <div>
            <h2 className="font-bold text-[#171923]">
              Internship Completion Eligibility
            </h2>
            <p className="mt-2 text-sm leading-7 text-[#667085]">
              To become eligible for internship completion, all required milestones, practical assignments and final project reviews must be approved.
            </p>
            <p className="mt-3 text-sm font-semibold text-[#635BDB]">
              {workspace.completedMilestones} of {workspace.totalMilestones} milestones approved.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
