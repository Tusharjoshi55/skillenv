"use client";

import { Suspense, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn } from "lucide-react";

import AuthLayout from "@/components/auth/auth-layout";
import GoogleSignInButton from "@/components/auth/google-sign-in-button";
import PasswordInput from "@/components/auth/password-input";
import { useAuth } from "@/components/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/api";
import { loginApi } from "@/lib/auth";

function getSafeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/dashboard";
  return raw;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeNext(searchParams.get("next"));
  const { setSession } = useAuth();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const rememberMe = form.get("rememberMe") === "on";

    try {
      const auth = await loginApi({ email, password, rememberMe });
      setSession(auth);
      router.push(auth.user.role === "ADMIN" && nextPath === "/dashboard" ? "/admin" : nextPath);
    } catch (err) {
      setError(getApiErrorMessage(err, "Invalid email or password."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="mb-5">
        <GoogleSignInButton onSuccess={() => router.push(nextPath)} />
        <div className="relative my-5 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#1f2636]" />
          </div>
          <span className="relative bg-[#111520] px-3 text-xs text-[#667085]">
            or sign in with email
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-2 text-[#f3f4f8]">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            className="w-full rounded-lg border border-[#1f2636] px-4 py-3 text-sm outline-none focus:border-[#7c74ff]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="password" className="text-sm font-medium text-[#f3f4f8]">
              Password
            </label>
            <Link
              href="/auth/forgot-password"
              className="text-xs font-medium text-[#a7a1ff] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-[#98a2b3]">
          <input
            type="checkbox"
            name="rememberMe"
            className="accent-[#7c74ff]"
          />
          Remember me
        </label>

        {error && (
          <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#7c74ff] hover:bg-[#675ef2] disabled:opacity-60 px-4 py-3 text-sm font-semibold text-white"
        >
          <LogIn size={17} />
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="text-sm text-center text-[#98a2b3] mt-6">
        Don&apos;t have an account?{" "}
        <Link href="/auth/register" className="font-semibold text-[#a7a1ff] hover:underline">
          Create account
        </Link>
      </p>
    </>
  );
}

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to continue your learning journey."
    >
      <Suspense fallback={<p className="text-sm text-[#98a2b3]">Loading...</p>}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
