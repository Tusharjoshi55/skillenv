"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock3,
  CreditCard,
  Download,
  ExternalLink,
  FileCheck,
  Loader2,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

import CertificateStatus from "@/components/dashboard/certificate-status";
import { getApiErrorMessage } from "@/lib/api";
import {
  analyzeGithubRepo,
  confirmBillingPayment,
  createBillingCheckout,
  downloadCertificate,
  getMyCertificate,
  issueCertificate,
} from "@/lib/platform-api";
import type { CertificateResponse, GitHubAnalysisResponse } from "@/types/internship";

export default function CertificatePage() {
  const [data, setData] = useState<CertificateResponse | null>(null);
  const [githubAnalysis, setGithubAnalysis] = useState<GitHubAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [notEnrolled, setNotEnrolled] = useState(false);

  const loadCertificate = useCallback(async () => {
    setError("");
    try {
      const res = await getMyCertificate();
      setData(res);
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
      void loadCertificate();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadCertificate]);

  async function handleAnalyzeGithub() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await analyzeGithubRepo();
      setGithubAnalysis(res);
      setMessage(`GitHub analysis complete: ${res.score}/100 (${res.status})`);
      await loadCertificate();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleSandboxPay() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const order = await createBillingCheckout();
      if (order.transactionRef) {
        await confirmBillingPayment(order.transactionRef);
        setMessage("Sandbox certification payment confirmed.");
      }
      await loadCertificate();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleIssue() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const updated = await issueCertificate();
      setData(updated);
      setMessage("Certificate issued successfully!");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDownload() {
    if (!data?.certificateId) return;
    setBusy(true);
    setError("");
    try {
      const blob = await downloadCertificate(data.certificateId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `certificate-${data.certificateId}.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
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
        Loading certificate status...
      </div>
    );
  }

  if (notEnrolled) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <div className="rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-10 text-center">
          <h1 className="text-2xl font-bold text-[#171923]">
            Enroll to earn your certificate
          </h1>
          <p className="mt-2 text-sm text-[#667085]">
            Complete an internship program to unlock your verified completion certificate.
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

  if (!data) {
    return (
      <div className="p-8">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error || "Unable to load certificate data."}
        </div>
      </div>
    );
  }

  const completedCount = data.requirements.filter(
    (item) => item.status === "completed"
  ).length;
  const totalRequirements = data.requirements.length;
  const isIssued = data.issued && Boolean(data.certificateId);
  const canIssue =
    data.eligible &&
    !isIssued &&
    (data.paymentStatus === "paid" || data.paymentStatus === "not-required");

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-5 pb-10 sm:p-8">
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
          <span>Dashboard</span>
          <span>/</span>
          <span className="text-[#635BDB]">Certificate</span>
        </div>

        <h1 className="text-2xl font-bold text-[#171923]">My Certificate</h1>
        <p className="text-sm text-[#667085] mt-1">
          Track your internship completion and certificate eligibility.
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

      {/* CERTIFICATE STATUS */}
      <div className="rounded-xl border border-[#EAECF0] bg-white p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="h-14 w-14 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
            <Award size={29} className="text-[#635BDB]" />
          </div>

          <div className="flex-1">
            <h2 className="font-semibold text-lg text-[#171923]">
              {data.internshipName}
            </h2>
            <p className="text-sm text-[#667085] mt-1">
              {data.duration} · {data.domain}
            </p>

            <div className="mt-3">
              {isIssued ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                  <CheckCircle2 size={14} />
                  Certificate Issued
                </span>
              ) : data.eligible ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                  <CheckCircle2 size={14} />
                  Eligible for Certification
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                  <Clock3 size={14} />
                  Requirements Pending
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-5 border-t border-gray-100">
          <div>
            <p className="text-xs text-gray-500">Internship Start Date</p>
            <p className="text-sm font-medium text-[#171923] mt-1">
              {data.startDate}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Internship End Date</p>
            <p className="text-sm font-medium text-[#171923] mt-1">
              {data.endDate}
            </p>
          </div>
        </div>
      </div>

      {/* ELIGIBILITY PROGRESS */}
      <div className="rounded-xl border border-[#EAECF0] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-[#171923]">
              Certificate Eligibility
            </h2>
            <p className="text-sm text-[#667085] mt-1">
              Complete all requirements to qualify.
            </p>
          </div>
          <ShieldCheck size={25} className="text-[#635BDB]" />
        </div>

        <div className="mt-5 flex items-center justify-between">
          <span className="text-sm text-gray-500">Requirements completed</span>
          <span className="text-xl font-bold text-[#635BDB]">
            {data.progressPercent}%
          </span>
        </div>

        <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden mt-2">
          <div
            className="h-full bg-[#635BDB] rounded-full transition-all duration-500"
            style={{ width: `${data.progressPercent}%` }}
          />
        </div>

        <p className="text-xs text-gray-500 mt-2">
          {completedCount} of {totalRequirements} requirements completed.
        </p>
      </div>

      {/* REQUIREMENTS */}
      <div className="rounded-xl border border-[#EAECF0] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-5">
          <FileCheck size={21} className="text-[#635BDB]" />
          <h2 className="font-semibold text-[#171923]">
            Eligibility Requirements
          </h2>
        </div>

        <div className="space-y-4">
          {data.requirements.map((requirement, index) => (
            <div
              key={requirement.id}
              className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0"
            >
              <div className="flex gap-3 flex-1">
                <div className="h-8 w-8 shrink-0 rounded-lg bg-gray-50 flex items-center justify-center text-xs font-semibold text-gray-500">
                  {index + 1}
                </div>
                <div>
                  <h3 className="text-sm font-medium text-[#171923]">
                    {requirement.title}
                  </h3>
                  <p className="text-xs text-[#667085] mt-1">
                    {requirement.description}
                  </p>
                </div>
              </div>

              <div className="sm:pl-3">
                <CertificateStatus status={requirement.status} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PAYMENT */}
      <div className="rounded-xl border border-[#EAECF0] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-indigo-50 flex items-center justify-center">
            <CreditCard size={21} className="text-[#635BDB]" />
          </div>
          <div className="flex-1">
            <h2 className="font-semibold text-[#171923]">
              Certification Payment
            </h2>
            <p className="text-xs text-[#667085] mt-1">
              Payment will be available after eligibility confirmation.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-lg bg-gray-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#171923]">Payment Status</p>
            <p className="text-xs text-gray-500 mt-1">
              {data.paymentStatus === "paid"
                ? "Your certification payment has been recorded."
                : data.paymentStatus === "pending"
                ? "Certification payment has not been completed."
                : "No payment is required."}
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-medium w-fit ${
              data.paymentStatus === "paid"
                ? "bg-green-50 text-green-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {data.paymentStatus === "paid"
              ? "Paid"
              : data.paymentStatus === "pending"
              ? "Pending"
              : "Not Required"}
          </span>
        </div>

        {!data.eligible && (
          <p className="text-xs text-amber-700 mt-3 flex items-center gap-2">
            <AlertCircle size={15} />
            Complete your internship requirements before proceeding to payment.
          </p>
        )}

        {data.eligible && data.paymentStatus === "pending" && (
          <button
            onClick={handleSandboxPay}
            disabled={busy}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#635BDB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5148C7] disabled:opacity-60"
          >
            <CreditCard size={16} />
            {busy ? "Processing..." : "Complete Certification Payment (Sandbox)"}
          </button>
        )}
      </div>

      {/* CERTIFICATE PREVIEW */}
      <div className="rounded-xl border border-[#EAECF0] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-5">
          <Award size={21} className="text-[#635BDB]" />
          <h2 className="font-semibold text-[#171923]">Certificate Preview</h2>
        </div>

        {isIssued ? (
          <div className="rounded-xl border-2 border-[#635BDB] p-6 text-center space-y-3">
            <Award size={40} className="mx-auto text-[#635BDB]" />
            <p className="text-xs tracking-widest text-gray-500 uppercase">
              Certificate of Completion
            </p>
            <h3 className="text-xl font-bold text-[#171923]">
              {data.studentName}
            </h3>
            <p className="text-sm text-gray-600">
              Successfully completed {data.internshipName}.
            </p>
            <p className="text-xs text-gray-500 font-mono">
              Certificate ID: {data.certificateId}
            </p>
            <button
              onClick={handleDownload}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-lg bg-[#635BDB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5148C7] disabled:opacity-60"
            >
              <Download size={16} />
              Download Certificate
            </button>
          </div>
        ) : (
          <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-8 text-center">
            <div className="mx-auto h-16 w-16 rounded-full bg-white flex items-center justify-center">
              <LockKeyhole size={29} className="text-gray-400" />
            </div>
            <h3 className="font-semibold text-[#171923] mt-4">
              {canIssue
                ? "Ready to Issue!"
                : "Certificate Not Yet Available"}
            </h3>
            <p className="text-sm text-gray-500 mt-2 max-w-md mx-auto">
              {canIssue
                ? "All requirements and payment checks are complete. Click below to generate your verified certificate."
                : "Your certificate will become available after successful completion, final approval and applicable certification payment."}
            </p>
            <button
              onClick={handleAnalyzeGithub}
              disabled={busy}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#635BDB] px-4 py-2 text-xs font-semibold text-[#635BDB] hover:bg-[#F0EFFF] disabled:opacity-60"
            >
              <ShieldCheck size={15} />
              {busy ? "Analyzing..." : "Analyze GitHub Repository"}
            </button>
            {githubAnalysis && (
              <div className="mt-3 rounded-lg bg-[#F8F7FF] border border-[#DCD9FF] p-3 text-left text-xs text-[#344054]">
                <strong>Score: {githubAnalysis.score}/100 ({githubAnalysis.status})</strong>
                <p className="mt-1 text-[#667085]">{githubAnalysis.summary}</p>
              </div>
            )}
            {canIssue && (
              <button
                onClick={handleIssue}
                disabled={busy}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#635BDB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5148C7] disabled:opacity-60"
              >
                <Award size={16} />
                {busy ? "Issuing..." : "Issue Certificate"}
              </button>
            )}
          </div>
        )}
      </div>

      {/* PUBLIC VERIFICATION */}
      <div className="rounded-xl border border-[#EAECF0] bg-white p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="h-11 w-11 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
            <ShieldCheck size={23} className="text-[#635BDB]" />
          </div>
          <div className="flex-1">
            <h2 className="font-semibold text-[#171923]">
              Certificate Verification
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Employers and other organizations can verify issued skillenv.in certificates.
            </p>
          </div>
          <Link
            href="/verify"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#EAECF0] px-4 py-2 text-sm font-medium text-[#635BDB] hover:bg-indigo-50"
          >
            Verify Certificate
            <ExternalLink size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
