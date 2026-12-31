"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import type { FormEvent } from "react";

import AuthLayout from "@/components/auth/auth-layout";
import GoogleSignInButton from "@/components/auth/google-sign-in-button";
import PasswordInput from "@/components/auth/password-input";
import { useAuth } from "@/components/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/api";
import { registerApi } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const form = new FormData(e.currentTarget);
    const fullName = String(form.get("fullName") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");
    const termsAccepted = form.get("terms") === "on";

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const auth = await registerApi({
        fullName,
        email,
        password,
        confirmPassword,
        termsAccepted,
      });
      setSession(auth);
      router.push("/dashboard");
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to create your account."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      description="Start learning, building and growing with skillenv.in."
    >
      <div className="mb-5">
        <GoogleSignInButton
          label="Sign up with Google"
          onSuccess={() => router.push("/dashboard")}
        />
        <div className="relative my-5 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#EAECF0]" />
          </div>
          <span className="relative bg-white px-3 text-xs text-[#98A2B3]">
            or register with email
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium mb-2">
            Full name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            placeholder="Enter your full name"
            autoComplete="name"
            required
            className="w-full rounded-lg border border-[#EAECF0] px-4 py-3 text-sm outline-none focus:border-[#635BDB] focus:ring-2 focus:ring-indigo-100"
          />
        </div>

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

        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-2">
            Password
          </label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            placeholder="Create a password"
            minLength={8}
          />
          <p className="text-xs text-gray-400 mt-1">
            Use at least 8 characters.
          </p>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2">
            Confirm password
          </label>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Confirm your password"
            minLength={8}
          />
        </div>

        <label className="flex items-start gap-2 text-xs text-gray-600">
          <input
            type="checkbox"
            name="terms"
            required
            className="mt-0.5 accent-[#635BDB]"
          />
          <span>I agree to the Terms of Service and Privacy Policy.</span>
        </label>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#635BDB] hover:bg-[#5148C7] disabled:opacity-60 px-4 py-3 text-sm font-semibold text-white"
        >
          <UserPlus size={17} />
          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="text-sm text-center text-gray-500 mt-6">
        Already have an account?{" "}
        <Link href="/auth/login" className="font-semibold text-[#635BDB] hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
