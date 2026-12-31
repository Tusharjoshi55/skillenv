"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Activity,
  CheckCircle2,
  Code2,
  ExternalLink,
  GitBranch,
  Loader2,
  Send,
} from "lucide-react";

import { getApiErrorMessage } from "@/lib/api";
import {
  connectGithubAccount,
  getCodeSubmissions,
  getCodingPerformance,
  getGithubStatus,
  pushCodeToGithub,
  type CodeSubmissionItem,
  type CodingPerformanceResponse,
  type GithubStatusResponse,
} from "@/lib/platform-api";

const STARTERS: Record<string, { file: string; code: string }> = {
  java: {
    file: "src/Main.java",
    code: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from SkillEnv Code Lab!");\n    }\n}\n`,
  },
  javascript: {
    file: "src/index.js",
    code: `function greet(name) {\n  return \`Hello, \${name}! Ready to ship.\`;\n}\n\nconsole.log(greet("Developer"));\n`,
  },
  python: {
    file: "main.py",
    code: `def main():\n    print("Hello from SkillEnv Code Lab!")\n\nif __name__ == "__main__":\n    main()\n`,
  },
  typescript: {
    file: "src/app.ts",
    code: `export function solve(input: string): string {\n  return input.trim().toUpperCase();\n}\n\nconsole.log(solve("skillenv"));\n`,
  },
};

export default function CodeLabPage() {
  const [ghStatus, setGhStatus] = useState<GithubStatusResponse | null>(null);
  const [perf, setPerf] = useState<CodingPerformanceResponse | null>(null);
  const [history, setHistory] = useState<CodeSubmissionItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Connect form
  const [ghUsername, setGhUsername] = useState("");
  const [ghToken, setGhToken] = useState("");
  const [connecting, setConnecting] = useState(false);

  // Editor state
  const [language, setLanguage] = useState("java");
  const [repoName, setRepoName] = useState("skillenv-internship");
  const [filePath, setFilePath] = useState(STARTERS.java.file);
  const [codeContent, setCodeContent] = useState(STARTERS.java.code);
  const [commitMessage, setCommitMessage] = useState("feat: complete daily task");
  const [pushing, setPushing] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [status, performance, subs] = await Promise.all([
        getGithubStatus(),
        getCodingPerformance(),
        getCodeSubmissions(),
      ]);
      setGhStatus(status);
      setPerf(performance);
      setHistory(subs);
      if (status.githubUsername) setGhUsername(status.githubUsername);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void loadAll(), 0);
    return () => clearTimeout(t);
  }, [loadAll]);

  async function handleConnect(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setConnecting(true);
    try {
      const updated = await connectGithubAccount({
        githubUsername: ghUsername.trim(),
        githubToken: ghToken.trim() || undefined,
      });
      setGhStatus(updated);
      setGhToken("");
      setMessage("GitHub connected! Automated performance tracking is now active.");
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setConnecting(false);
    }
  }

  async function handlePush(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setPushing(true);
    try {
      const res = await pushCodeToGithub({
        repoName: repoName.trim(),
        filePath: filePath.trim(),
        language,
        codeContent,
        commitMessage: commitMessage.trim(),
      });
      setMessage(res.message);
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setPushing(false);
    }
  }

  function switchLanguage(next: string) {
    setLanguage(next);
    const tpl = STARTERS[next];
    if (tpl) {
      setFilePath(tpl.file);
      setCodeContent(tpl.code);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-8 text-sm text-[#98a2b3]">
        <Loader2 size={18} className="animate-spin text-[#a7a1ff]" />
        Loading Code Lab...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 sm:p-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#a7a1ff]">
          Integrated Workspace
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#f3f4f8] sm:text-3xl">
          Code Lab &amp; GitHub Sync
        </h1>
        <p className="mt-2 text-sm text-[#98a2b3]">
          Connect your GitHub once, write code here, and push directly to your repository for automated tracking.
        </p>
      </div>

      {error && <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">{error}</div>}
      {message && <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">{message}</div>}

      {/* Automated Performance Strip */}
      {perf && (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Performance Score", value: `${perf.performanceScore}/100` },
            { label: "GitHub Auto-Pushes", value: String(perf.githubPushedCount) },
            { label: "Code Snapshots", value: String(perf.totalCodeSnapshots) },
            { label: "Public Repos", value: String(perf.publicRepos) },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-[#1f2636] bg-[#111520] p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#98a2b3]">{stat.label}</p>
                <Activity size={16} className="text-[#a7a1ff]" />
              </div>
              <p className="mt-2 text-2xl font-bold text-[#f3f4f8]">{stat.value}</p>
            </div>
          ))}
        </section>
      )}

      {/* One-Time GitHub Connection */}
      <section className="rounded-2xl border border-[#1f2636] bg-[#111520] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7c74ff]/15 text-[#a7a1ff]">
              <GitBranch size={20} />
            </div>
            <div>
              <h2 className="font-bold text-[#f3f4f8]">One-Time GitHub Connection</h2>
              <p className="text-xs text-[#98a2b3]">
                {ghStatus?.connected
                  ? `Connected as @${ghStatus.githubUsername}${ghStatus.hasPushToken ? " (auto-push enabled)" : " (tracking only — add PAT for auto-push)"}`
                  : "Link your GitHub account once so every submission and push is tracked automatically."}
              </p>
            </div>
          </div>
          {ghStatus?.connected && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <CheckCircle2 size={14} /> Connected
            </span>
          )}
        </div>

        <form onSubmit={handleConnect} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input
            value={ghUsername}
            onChange={(e) => setGhUsername(e.target.value)}
            placeholder="GitHub username (e.g. octocat)"
            required
            className="rounded-xl border border-[#1f2636] bg-[#0b0f17] px-3.5 py-2.5 text-sm outline-none focus:border-[#7c74ff]"
          />
          <input
            type="password"
            value={ghToken}
            onChange={(e) => setGhToken(e.target.value)}
            placeholder="GitHub PAT (optional, repo scope for direct push)"
            className="rounded-xl border border-[#1f2636] bg-[#0b0f17] px-3.5 py-2.5 text-sm outline-none focus:border-[#7c74ff]"
          />
          <button
            type="submit"
            disabled={connecting}
            className="rounded-xl bg-[#7c74ff] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#675ef2] disabled:opacity-60"
          >
            {connecting ? "Saving..." : ghStatus?.connected ? "Update Connection" : "Connect GitHub"}
          </button>
        </form>
      </section>

      {/* Code Editor + History */}
      <section className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <form onSubmit={handlePush} className="rounded-2xl border border-[#1f2636] bg-[#111520] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-bold text-[#f3f4f8]">
              <Code2 size={18} className="text-[#a7a1ff]" />
              Editor
            </h2>
            <select
              value={language}
              onChange={(e) => switchLanguage(e.target.value)}
              className="rounded-lg border border-[#1f2636] bg-[#0b0f17] px-3 py-1.5 text-xs font-semibold outline-none"
            >
              <option value="java">Java 21</option>
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="python">Python</option>
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={repoName}
              onChange={(e) => setRepoName(e.target.value)}
              placeholder="Repository name (e.g. java-internship)"
              required
              className="rounded-xl border border-[#1f2636] bg-[#0b0f17] px-3.5 py-2.5 text-xs font-mono outline-none focus:border-[#7c74ff]"
            />
            <input
              value={filePath}
              onChange={(e) => setFilePath(e.target.value)}
              placeholder="File path (e.g. src/Main.java)"
              required
              className="rounded-xl border border-[#1f2636] bg-[#0b0f17] px-3.5 py-2.5 text-xs font-mono outline-none focus:border-[#7c74ff]"
            />
          </div>

          <textarea
            value={codeContent}
            onChange={(e) => setCodeContent(e.target.value)}
            rows={14}
            spellCheck={false}
            className="w-full rounded-xl border border-[#1f2636] bg-[#080b11] p-4 font-mono text-sm leading-6 text-[#e2e8f0] outline-none focus:border-[#7c74ff]"
          />

          <div className="flex flex-wrap gap-3">
            <input
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              placeholder="Commit message"
              className="flex-1 min-w-[200px] rounded-xl border border-[#1f2636] bg-[#0b0f17] px-3.5 py-2.5 text-sm outline-none focus:border-[#7c74ff]"
            />
            <button
              type="submit"
              disabled={pushing}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7c74ff] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#675ef2] disabled:opacity-60"
            >
              <Send size={15} />
              {pushing ? "Pushing..." : "Save & Push to GitHub"}
            </button>
          </div>
        </form>

        <div className="rounded-2xl border border-[#1f2636] bg-[#111520] p-5 space-y-3">
          <h2 className="font-bold text-[#f3f4f8]">Recent Pushes</h2>
          {history.length === 0 ? (
            <p className="text-xs text-[#98a2b3]">No code snapshots yet. Save your first file from the editor.</p>
          ) : (
            <div className="space-y-2.5">
              {history.map((item) => (
                <div key={item.id} className="rounded-xl border border-[#1f2636] bg-[#0b0f17] p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-[#f3f4f8] truncate">{item.filePath}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${item.pushStatus === "PUSHED" ? "bg-emerald-500/15 text-emerald-300" : "bg-[#1f2636] text-[#98a2b3]"}`}>
                      {item.pushStatus}
                    </span>
                  </div>
                  <p className="text-[#98a2b3] truncate">{item.repoName} · {item.commitMessage}</p>
                  {item.githubCommitUrl && (
                    <a href={item.githubCommitUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#a7a1ff] hover:underline">
                      View on GitHub <ExternalLink size={11} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
