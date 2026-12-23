"use client";

import { Suspense, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LockKeyhole } from "lucide-react";

import AuthLayout from "@/components/auth/auth-layout";
import PasswordInput from "@/components/auth/password-input";
import { getApiErrorMessage } from "@/lib/api";
import { resetPasswordApi } from "@/lib/auth";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get("token") ?? "";
  const [token, setToken] = useState(initialToken);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setError("");

    const form = new FormData(e.currentTarget);
    const password = String(form.get("password") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");

    if (!token.trim()) {
      setError("Reset token is required.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await resetPasswordApi({
        token: token.trim(),
        password,
        confirmPassword,
      });
      setMessage(response.message);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to reset password."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="token" className="block text-sm font-medium mb-2">
          Reset token
        </label>
        <input
          id="token"
          name="token"
          type="text"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Paste your reset token"
          required
          className="w-full rounded-lg border border-[#EAECF0] px-4 py-3 text-sm outline-none focus:border-[#635BDB] focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium mb-2">
          New password
        </label>

        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          placeholder="Enter new password"
          minLength={8}
        />
      </div>

      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2">
          Confirm new password
        </label>

        <PasswordInput
          id="confirmPassword"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Confirm new password"
          minLength={8}
        />
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
          {error}
        </p>
      )}

      {message && (
        <p role="status" className="rounded-lg bg-green-50 p-3 text-xs text-green-700">
          {message}{" "}
          <Link href="/auth/login" className="font-semibold underline">
            Sign in now
          </Link>
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#635BDB] hover:bg-[#5148C7] disabled:opacity-60 px-4 py-3 text-sm font-semibold text-white"
      >
        <LockKeyhole size={17} />
        {submitting ? "Resetting password..." : "Reset password"}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      title="Reset your password"
      description="Create a new password for your account."
    >
      <Suspense fallback={<p className="text-sm text-gray-500">Loading...</p>}>
        <ResetPasswordForm />
      </Suspense>

      <p className="text-sm text-center mt-6">
        <Link href="/auth/login" className="font-semibold text-[#635BDB] hover:underline">
          Back to login
        </Link>
      </p>
    </AuthLayout>
  );
}
