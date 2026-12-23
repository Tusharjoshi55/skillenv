"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Code2,
  FileText,
  Loader2,
  Play,
  Search,
  Send,
} from "lucide-react";

import { getApiErrorMessage } from "@/lib/api";
import { getTasksWorkspace, startTask, submitTask } from "@/lib/platform-api";
import type {
  TaskResponse,
  TaskStatusLabel,
  TaskWorkspaceResponse,
} from "@/types/internship";

const filters = [
  "All",
  "Pending",
  "In Progress",
  "Submitted",
  "Approved",
  "Rejected",
] as const;

type Filter = (typeof filters)[number];

export default function TasksPage() {
  const [workspace, setWorkspace] = useState<TaskWorkspaceResponse | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [filter, setFilter] = useState<Filter>("All");
  const [search, setSearch] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [submissionMessage, setSubmissionMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notEnrolled, setNotEnrolled] = useState(false);

  const loadTasks = useCallback(async () => {
    setError("");
    try {
      const data = await getTasksWorkspace({
        status: filter === "All" ? undefined : filter,
        search: search.trim() || undefined,
      });
      setWorkspace(data);
      setSelectedTaskId((current) => {
        if (current && data.tasks.some((t) => t.id === current)) return current;
        return data.tasks[0]?.id ?? null;
      });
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
  }, [filter, search]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const selectedTask: TaskResponse | undefined = workspace?.tasks.find(
    (task) => task.id === selectedTaskId
  );

  useEffect(() => {
    if (selectedTask) {
      setGithubUrl(selectedTask.githubUrl ?? "");
      setNotes(selectedTask.notes ?? "");
    }
  }, [selectedTaskId, selectedTask?.githubUrl, selectedTask?.notes]);

  async function handleStart() {
    if (!selectedTask) return;
    setBusy(true);
    setError("");
    setSubmissionMessage("");
    try {
      await startTask(selectedTask.id);
      setSubmissionMessage("Task marked as In Progress.");
      await loadTasks();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit() {
    if (!selectedTask) return;
    setError("");
    setSubmissionMessage("");

    const validUrl = /^https:\/\/(www\.)?github\.com\/[^/]+\/[^/]+\/?$/.test(
      githubUrl.trim()
    );
    if (!validUrl) {
      setError("Enter a valid GitHub repository URL.");
      return;
    }

    setBusy(true);
    try {
      await submitTask(selectedTask.id, {
        githubUrl: githubUrl.trim(),
        notes: notes.trim() || undefined,
      });
      setSubmissionMessage("Assignment submitted successfully and awaiting review.");
      await loadTasks();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function statusStyle(status: TaskStatusLabel) {
    switch (status) {
      case "Approved":
        return "bg-[#ECFDF3] text-[#16A34A]";
      case "Rejected":
        return "bg-[#FEF3F2] text-[#D92D20]";
      case "Submitted":
        return "bg-[#EFF8FF] text-[#1570EF]";
      case "In Progress":
        return "bg-[#F0EFFF] text-[#635BDB]";
      default:
        return "bg-[#F2F4F7] text-[#667085]";
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-8 text-sm text-[#667085]">
        <Loader2 size={20} className="animate-spin text-[#635BDB]" />
        Loading daily tasks...
      </div>
    );
  }

  if (notEnrolled) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <div className="rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-10 text-center">
          <h1 className="text-2xl font-bold text-[#171923]">
            Enroll to access tasks
          </h1>
          <p className="mt-2 text-sm text-[#667085]">
            Join an internship program to start completing practical assignments.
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

  const summary = workspace?.summary ?? {
    totalTasks: 0,
    pending: 0,
    inProgress: 0,
    submitted: 0,
    approved: 0,
    rejected: 0,
  };
  const tasks = workspace?.tasks ?? [];

  return (
    <div className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">
      <div>
        <p className="text-sm font-medium text-[#635BDB]">
          INTERNSHIP WORKSPACE
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[#171923] sm:text-3xl">
          Daily Tasks
        </h1>
        <p className="mt-2 text-sm text-[#667085]">
          Complete your practical assignments and submit your work.
        </p>
      </div>

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Total Tasks", value: summary.totalTasks, icon: FileText },
          { label: "Pending", value: summary.pending, icon: Clock3 },
          { label: "Submitted", value: summary.submitted, icon: Send },
          { label: "Approved", value: summary.approved, icon: CheckCircle2 },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-[#EAECF0] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#667085]">{item.label}</p>
                <Icon size={19} className="text-[#635BDB]" />
              </div>
              <p className="mt-3 text-2xl font-bold text-[#171923]">
                {item.value}
              </p>
            </div>
          );
        })}
      </section>

      <section className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
        {/* Task list */}
        <div className="rounded-2xl border border-[#EAECF0] bg-white p-5">
          <h2 className="font-bold text-[#171923]">Assigned Tasks</h2>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#EAECF0] px-3">
            <Search size={17} className="text-[#98A2B3]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks..."
              className="w-full py-3 text-sm outline-none"
            />
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
            {filters.map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold ${
                  filter === item
                    ? "bg-[#635BDB] text-white"
                    : "bg-[#F8F9FC] text-[#667085]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mt-3 space-y-2">
            {tasks.map((task) => {
              const active = selectedTaskId === task.id;
              return (
                <button
                  key={task.id}
                  onClick={() => {
                    setSelectedTaskId(task.id);
                    setSubmissionMessage("");
                    setError("");
                  }}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    active
                      ? "border-[#635BDB] bg-[#F8F7FF]"
                      : "border-[#EAECF0] hover:bg-[#F8F9FC]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#667085]">
                      DAY {task.day}
                    </span>
                    <span
                      className={`rounded-full px-2 py-1 text-[10px] font-semibold ${statusStyle(task.status)}`}
                    >
                      {task.status}
                    </span>
                  </div>

                  <p className="mt-3 text-sm font-semibold text-[#171923]">
                    {task.title}
                  </p>

                  <p className="mt-2 text-xs text-[#667085]">
                    {task.category} · {task.difficulty}
                  </p>
                </button>
              );
            })}

            {tasks.length === 0 && (
              <p className="py-8 text-center text-sm text-[#667085]">
                No matching tasks found.
              </p>
            )}
          </div>
        </div>

        {/* Task details */}
        <div className="space-y-5">
          {selectedTask ? (
            <>
              <div className="rounded-2xl border border-[#EAECF0] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-[#635BDB]">
                    DAY {selectedTask.day} ASSIGNMENT
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(selectedTask.status)}`}
                  >
                    {selectedTask.status}
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-bold text-[#171923] sm:text-2xl">
                  {selectedTask.title}
                </h2>

                <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#667085]">
                  <span className="flex items-center gap-2">
                    <Code2 size={15} />
                    {selectedTask.difficulty}
                  </span>
                  <span className="flex items-center gap-2">
                    <Clock3 size={15} />
                    {selectedTask.duration}
                  </span>
                </div>

                <div className="mt-7">
                  <h3 className="font-bold text-[#171923]">Problem Statement</h3>
                  <p className="mt-3 text-sm leading-7 text-[#667085]">
                    {selectedTask.description}
                  </p>
                </div>

                <div className="mt-7">
                  <h3 className="font-bold text-[#171923]">Requirements</h3>
                  <div className="mt-4 space-y-3">
                    {selectedTask.requirements.map((requirement, index) => (
                      <div
                        key={index}
                        className="flex gap-3 text-sm text-[#475467]"
                      >
                        <CheckCircle2
                          size={17}
                          className="mt-0.5 shrink-0 text-[#635BDB]"
                        />
                        {requirement}
                      </div>
                    ))}
                  </div>
                </div>

                {selectedTask.reviewFeedback && (
                  <div className="mt-6 rounded-xl border border-[#EAECF0] bg-[#F8F9FC] p-4">
                    <p className="text-xs font-semibold text-[#667085]">
                      Reviewer Feedback
                    </p>
                    <p className="mt-1 text-sm text-[#344054]">
                      {selectedTask.reviewFeedback}
                    </p>
                  </div>
                )}

                {selectedTask.status === "Pending" && (
                  <button
                    onClick={handleStart}
                    disabled={busy}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#635BDB] px-4 py-2.5 text-sm font-semibold text-[#635BDB] hover:bg-[#F0EFFF] disabled:opacity-50"
                  >
                    <Play size={15} />
                    Start Task
                  </button>
                )}
              </div>

              {/* Submission */}
              <div className="rounded-2xl border border-[#EAECF0] bg-white p-6">
                <h3 className="font-bold text-[#171923]">Submit Your Work</h3>
                <p className="mt-2 text-sm text-[#667085]">
                  Submission format: {selectedTask.submissionType}
                </p>

                <label className="mt-5 block text-sm font-semibold text-[#344054]">
                  GitHub Repository URL
                </label>
                <input
                  value={githubUrl}
                  onChange={(event) => {
                    setGithubUrl(event.target.value);
                    setSubmissionMessage("");
                    setError("");
                  }}
                  placeholder="https://github.com/username/project"
                  className="mt-2 w-full rounded-xl border border-[#EAECF0] px-4 py-3 text-sm outline-none focus:border-[#635BDB]"
                />

                <label className="mt-4 block text-sm font-semibold text-[#344054]">
                  Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Add any implementation notes for the reviewer..."
                  rows={3}
                  className="mt-2 w-full rounded-xl border border-[#EAECF0] px-4 py-3 text-sm outline-none focus:border-[#635BDB]"
                />

                {error && (
                  <p className="mt-3 text-sm text-red-600">{error}</p>
                )}

                {submissionMessage && (
                  <p className="mt-3 text-sm text-green-600">
                    {submissionMessage}
                  </p>
                )}

                <button
                  onClick={handleSubmit}
                  disabled={busy || selectedTask.status === "Approved"}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#635BDB] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5148C7] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send size={16} />
                  {busy
                    ? "Submitting..."
                    : selectedTask.status === "Submitted"
                    ? "Update Submission"
                    : "Submit Assignment"}
                </button>

                {selectedTask.status === "Approved" && (
                  <p className="mt-3 flex items-center gap-2 text-sm text-[#16A34A]">
                    <CheckCircle2 size={16} />
                    This task has been approved.
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-[#EAECF0] bg-white p-10 text-center text-sm text-[#667085]">
              Select a task to view its details.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
