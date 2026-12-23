"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";

import AuthLayout from "@/components/auth/auth-layout";
import { getApiErrorMessage } from "@/lib/api";
import { forgotPasswordApi } from "@/lib/auth";

export default function ForgotPasswordPage() {
  const [submittedMessage, setSubmittedMessage] = useState("");
  const [resetTokenPreview, setResetTokenPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();

    try {
      const response = await forgotPasswordApi({ email });
      setSubmittedMessage(response.message);
      setResetTokenPreview(response.resetTokenPreview);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to process password reset request."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      description="Enter your email address to request a password reset."
    >
      {submittedMessage ? (
        <div className="rounded-lg bg-green-50 p-4 text-center space-y-3">
          <Mail size={28} className="mx-auto text-green-600" />

          <h2 className="font-semibold text-green-800">Request received</h2>

          <p className="text-xs text-green-700">{submittedMessage}</p>

          {resetTokenPreview && (
            <div className="rounded-lg border border-green-200 bg-white p-3 text-left text-xs">
              <p className="font-semibold text-[#171923]">Dev reset token:</p>
              <p className="mt-1 break-all font-mono text-[#635BDB]">
                {resetTokenPreview}
              </p>
              <Link
                href={`/auth/reset-password?token=${encodeURIComponent(resetTokenPreview)}`}
                className="mt-2 inline-block font-semibold text-[#635BDB] hover:underline"
              >
                Continue to reset password →
              </Link>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-2">
              Email address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              className="w-full rounded-lg border border-[#EAECF0] px-4 py-3 text-sm outline-none focus:border-[#635BDB] focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#635BDB] hover:bg-[#5148C7] disabled:opacity-60 px-4 py-3 text-sm font-semibold text-white"
          >
            {submitting ? "Sending request..." : "Send reset request"}
          </button>
        </form>
      )}

      <p className="text-sm text-center mt-6">
        <Link href="/auth/login" className="font-semibold text-[#635BDB] hover:underline">
          Back to login
        </Link>
      </p>
    </AuthLayout>
  );
}
