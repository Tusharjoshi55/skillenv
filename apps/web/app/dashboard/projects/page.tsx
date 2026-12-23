"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Code2,
  ExternalLink,
  FileText,
  FolderGit2,
  FolderKanban,
  Loader2,
  Play,
  Send,
  Sparkles,
} from "lucide-react";

import { getApiErrorMessage } from "@/lib/api";
import {
  getProjectsWorkspace,
  startProject,
  submitProject,
} from "@/lib/platform-api";
import type {
  ProjectStatusLabel,
  ProjectWorkspaceResponse,
} from "@/types/internship";

const statusStyles: Record<ProjectStatusLabel, string> = {
  "Not Started": "bg-gray-100 text-gray-600",
  "In Progress": "bg-blue-100 text-blue-700",
  Submitted: "bg-purple-100 text-purple-700",
  "Under Review": "bg-amber-100 text-amber-700",
  Approved: "bg-green-100 text-green-700",
  "Changes Required": "bg-red-100 text-red-700",
};

export default function ProjectsPage() {
  const [workspace, setWorkspace] = useState<ProjectWorkspaceResponse | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [githubUrl, setGithubUrl] = useState("");
  const [documentationUrl, setDocumentationUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notEnrolled, setNotEnrolled] = useState(false);

  const loadProjects = useCallback(async () => {
    setError("");
    try {
      const data = await getProjectsWorkspace();
      setWorkspace(data);
      setSelectedProjectId((current) => {
        if (current && data.projects.some((p) => p.id === current)) return current;
        return data.projects[0]?.id ?? null;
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
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const selected = workspace?.projects.find((p) => p.id === selectedProjectId);

  useEffect(() => {
    if (selected) {
      setGithubUrl(selected.githubUrl ?? "");
      setDocumentationUrl(selected.documentationUrl ?? "");
      setNotes(selected.notes ?? "");
    }
  }, [selectedProjectId, selected?.githubUrl, selected?.documentationUrl, selected?.notes]);

  async function handleStart() {
    if (!selected) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await startProject(selected.id);
      setMessage("Project marked as In Progress.");
      await loadProjects();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit() {
    setError("");
    setMessage("");
    if (!selected) return;

    if (!/^https:\/\/(www\.)?github\.com\/[^/]+\/[^/]+\/?$/.test(githubUrl.trim())) {
      setError("Enter a valid GitHub repository URL.");
      return;
    }

    if (!/^https?:\/\/.+\..+/.test(documentationUrl.trim())) {
      setError("Enter a valid documentation URL.");
      return;
    }

    setBusy(true);
    try {
      await submitProject(selected.id, {
        githubUrl: githubUrl.trim(),
        documentationUrl: documentationUrl.trim(),
        notes: notes.trim() || undefined,
      });
      setMessage("Project submitted successfully for evaluation.");
      await loadProjects();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-8 text-sm text-[#667085]">
        <Loader2 size={20} className="animate-spin text-[#635BDB]" />
        Loading projects...
      </div>
    );
  }

  if (notEnrolled) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <div className="rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-10 text-center">
          <h1 className="text-2xl font-bold text-[#171923]">
            Enroll to access projects
          </h1>
          <p className="mt-2 text-sm text-[#667085]">
            Join an internship track to build and submit real-world projects.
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

  const projects = workspace?.projects ?? [];
  const summary = workspace?.summary ?? {
    totalProjects: 0,
    inProgress: 0,
    submitted: 0,
    approved: 0,
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8">
      <div>
        <p className="text-sm font-medium text-[#635BDB]">
          Internship Workspace
        </p>
        <h1 className="mt-1 text-3xl font-bold text-[#171923]">My Projects</h1>
        <p className="mt-2 text-[#667085]">
          Build practical projects and demonstrate your skills.
        </p>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={<FolderKanban size={21} />}
          label="Total Projects"
          value={summary.totalProjects}
        />
        <SummaryCard
          icon={<Clock3 size={21} />}
          label="In Progress"
          value={summary.inProgress}
        />
        <SummaryCard
          icon={<CheckCircle2 size={21} />}
          label="Submitted"
          value={summary.submitted}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Project list */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#171923]">
            Assigned Projects
          </h2>

          {projects.map((project) => (
            <button
              key={project.id}
              onClick={() => {
                setSelectedProjectId(project.id);
                setMessage("");
                setError("");
              }}
              className={`w-full rounded-2xl border bg-white p-5 text-left transition ${
                selectedProjectId === project.id
                  ? "border-[#635BDB] ring-2 ring-[#635BDB]/10"
                  : "border-[#EAECF0] hover:border-[#635BDB]/40"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-[#635BDB]/10 p-3 text-[#635BDB]">
                    <FolderKanban size={22} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#171923]">
                      {project.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#667085]">
                      {project.domain}
                    </p>
                  </div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[project.status]}`}
                >
                  {project.status}
                </span>
              </div>

              <p className="mt-4 text-sm leading-6 text-[#667085]">
                {project.description}
              </p>

              <div className="mt-4 flex justify-between text-xs text-[#667085]">
                <span>{project.difficulty}</span>
                <span>{project.duration}</span>
              </div>
            </button>
          ))}
        </section>

        {/* Project details */}
        {selected && (
          <section className="space-y-5 rounded-2xl border border-[#EAECF0] bg-white p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-[#635BDB]">
                  Project #{selected.id}
                  {selected.finalProject ? " · Final Capstone" : ""}
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#171923]">
                  {selected.title}
                </h2>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[selected.status]}`}
              >
                {selected.status}
              </span>
            </div>

            <p className="text-sm leading-6 text-[#667085]">
              {selected.description}
            </p>

            {selected.status === "Not Started" && (
              <button
                onClick={handleStart}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl border border-[#635BDB] px-4 py-2 text-sm font-semibold text-[#635BDB] hover:bg-[#F0EFFF] disabled:opacity-50"
              >
                <Play size={15} />
                Start Project
              </button>
            )}

            {/* Technologies */}
            <div>
              <h3 className="mb-3 flex items-center gap-2 font-semibold text-[#171923]">
                <Code2 size={18} />
                Technologies
              </h3>
              <div className="flex flex-wrap gap-2">
                {selected.technologies.map((technology) => (
                  <span
                    key={technology}
                    className="rounded-lg bg-[#F3F2FF] px-3 py-1.5 text-xs font-medium text-[#635BDB]"
                  >
                    {technology}
                  </span>
                ))}
              </div>
            </div>

            {/* Requirements */}
            <div>
              <h3 className="mb-3 font-semibold text-[#171923]">
                Project Requirements
              </h3>
              <ul className="space-y-2">
                {selected.requirements.map((item, index) => (
                  <li key={index} className="flex gap-2 text-sm text-[#667085]">
                    <CheckCircle2
                      size={17}
                      className="mt-0.5 shrink-0 text-[#16A34A]"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Deliverables */}
            <div>
              <h3 className="mb-3 font-semibold text-[#171923]">
                Required Deliverables
              </h3>
              <ul className="space-y-2">
                {selected.deliverables.map((item, index) => (
                  <li key={index} className="flex gap-2 text-sm text-[#667085]">
                    <FileText
                      size={17}
                      className="mt-0.5 shrink-0 text-[#635BDB]"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {selected.reviewFeedback && (
              <div className="rounded-xl border border-[#EAECF0] bg-[#F8F9FC] p-4">
                <p className="text-xs font-semibold text-[#667085]">
                  Reviewer Feedback
                </p>
                <p className="mt-1 text-sm text-[#344054]">
                  {selected.reviewFeedback}
                </p>
              </div>
            )}

            {/* Submission */}
            <div className="border-t border-[#EAECF0] pt-5">
              <h3 className="font-semibold text-[#171923]">
                Submit Your Project
              </h3>
              <p className="mt-1 text-sm text-[#667085]">
                Share your GitHub repository and project documentation.
              </p>

              <label className="mb-2 mt-5 block text-sm font-medium text-[#171923]">
                GitHub Repository URL
              </label>
              <div className="relative">
                <FolderGit2
                  size={18}
                  className="absolute left-3 top-3.5 text-[#667085]"
                />
                <input
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username/project"
                  className="w-full rounded-xl border border-[#EAECF0] py-3 pl-10 pr-3 text-sm outline-none focus:border-[#635BDB]"
                />
              </div>

              <label className="mb-2 mt-4 block text-sm font-medium text-[#171923]">
                Documentation URL
              </label>
              <div className="relative">
                <ExternalLink
                  size={18}
                  className="absolute left-3 top-3.5 text-[#667085]"
                />
                <input
                  value={documentationUrl}
                  onChange={(e) => setDocumentationUrl(e.target.value)}
                  placeholder="https://docs.google.com/..."
                  className="w-full rounded-xl border border-[#EAECF0] py-3 pl-10 pr-3 text-sm outline-none focus:border-[#635BDB]"
                />
              </div>

              <label className="mb-2 mt-4 block text-sm font-medium text-[#171923]">
                Notes (optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Highlight key features or setup details..."
                className="w-full rounded-xl border border-[#EAECF0] p-3 text-sm outline-none focus:border-[#635BDB]"
              />

              {error && (
                <p className="mt-3 flex items-center gap-2 text-sm text-red-600">
                  <AlertCircle size={16} />
                  {error}
                </p>
              )}

              {message && (
                <p className="mt-3 flex items-center gap-2 text-sm text-green-600">
                  <CheckCircle2 size={16} />
                  {message}
                </p>
              )}

              <button
                onClick={handleSubmit}
                disabled={
                  busy ||
                  selected.status === "Approved" ||
                  selected.status === "Under Review"
                }
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#635BDB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5148C7] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={17} />
                {busy ? "Submitting..." : "Submit Project"}
              </button>
            </div>

            {/* AI review preview */}
            <div className="rounded-xl border border-[#E4E0FF] bg-[#F8F7FF] p-4">
              <h3 className="flex items-center gap-2 font-semibold text-[#635BDB]">
                <Sparkles size={18} />
                AI Project Evaluation
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#667085]">
                {selected.aiEvaluationSummary ||
                  "Evaluation will be available after submission."}
              </p>
              <span className="mt-3 inline-block rounded-full bg-white px-3 py-1 text-xs font-medium text-[#635BDB]">
                Status: {selected.aiEvaluationStatus}
              </span>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-[#EAECF0] bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#667085]">{label}</p>
        <span className="text-[#635BDB]">{icon}</span>
      </div>
      <p className="mt-3 text-3xl font-bold text-[#171923]">{value}</p>
    </div>
  );
}
