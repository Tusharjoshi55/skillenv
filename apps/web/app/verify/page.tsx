"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Search, ShieldCheck, XCircle } from "lucide-react";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { getApiErrorMessage } from "@/lib/api";
import { verifyCertificate } from "@/lib/platform-api";
import type { CertificateVerificationResponse } from "@/types/internship";

export default function VerifyCertificatePage() {
  const [certificateId, setCertificateId] = useState("");
  const [result, setResult] = useState<CertificateVerificationResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!certificateId.trim()) return;
    setError("");
    setResult(null);
    setLoading(true);

    try {
      const data = await verifyCertificate(certificateId.trim());
      setResult(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />

      <main className="min-h-[70vh] bg-[#F8F9FC] py-16">
        <div className="container max-w-2xl space-y-6">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0EFFF] text-[#635BDB]">
              <ShieldCheck size={30} />
            </div>
            <h1 className="mt-4 text-3xl font-bold text-[#171923]">
              Verify a Certificate
            </h1>
            <p className="mt-2 text-sm text-[#667085]">
              Enter a skillenv.in Certificate ID (e.g., SKV-2026-A1B2C3) to confirm authenticity.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#EAECF0] bg-white p-6 flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#98A2B3]"
              />
              <input
                value={certificateId}
                onChange={(e) => setCertificateId(e.target.value)}
                placeholder="SKV-2026-XXXXXX"
                required
                className="w-full rounded-xl border border-[#EAECF0] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#635BDB]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#635BDB] px-6 py-3 text-sm font-semibold text-white hover:bg-[#5148C7] disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify"}
            </button>
          </form>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {result && (
            <div
              className={`rounded-2xl border p-6 ${
                result.valid
                  ? "border-green-200 bg-green-50"
                  : "border-red-200 bg-red-50"
              }`}
            >
              <div className="flex items-start gap-3">
                {result.valid ? (
                  <CheckCircle2 className="shrink-0 text-green-600" size={24} />
                ) : (
                  <XCircle className="shrink-0 text-red-600" size={24} />
                )}
                <div className="space-y-1">
                  <h2 className="font-bold text-[#171923]">
                    {result.valid
                      ? "Valid Certificate"
                      : result.revoked
                      ? "Certificate Revoked"
                      : "Certificate Not Found"}
                  </h2>
                  <p className="text-sm text-[#475467]">{result.message}</p>
                </div>
              </div>

              {result.studentName && (
                <div className="mt-5 grid gap-4 rounded-xl bg-white p-4 sm:grid-cols-2 text-sm">
                  <div>
                    <p className="text-xs text-[#667085]">Student</p>
                    <p className="font-semibold text-[#171923]">
                      {result.studentName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#667085]">Certificate ID</p>
                    <p className="font-mono font-semibold text-[#635BDB]">
                      {result.certificateId}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#667085]">Program</p>
                    <p className="font-semibold text-[#171923]">
                      {result.internshipName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#667085]">Duration</p>
                    <p className="font-semibold text-[#171923]">
                      {result.duration}
                    </p>
                  </div>
                  {result.startDate && result.endDate && (
                    <div className="sm:col-span-2">
                      <p className="text-xs text-[#667085]">Dates</p>
                      <p className="font-semibold text-[#171923]">
                        {result.startDate} to {result.endDate}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
