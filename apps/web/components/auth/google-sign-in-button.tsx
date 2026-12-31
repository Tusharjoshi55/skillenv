"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/api";
import { googleLoginApi } from "@/lib/auth";

interface GoogleSignInButtonProps {
  onSuccess?: () => void;
  label?: string;
}

export default function GoogleSignInButton({
  onSuccess,
  label = "Continue with Google",
}: GoogleSignInButtonProps) {
  const { setSession } = useAuth();
  const [showDevModal, setShowDevModal] = useState(false);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGoogleClick() {
    setError("");
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    const googleObj = (
      window as unknown as {
        google?: {
          accounts?: {
            id?: {
              initialize: (opts: {
                client_id: string;
                callback: (resp: { credential?: string }) => void;
              }) => void;
              prompt: () => void;
            };
          };
        };
      }
    ).google;

    if (clientId && googleObj?.accounts?.id) {
      setLoading(true);
      googleObj.accounts.id.initialize({
        client_id: clientId,
        callback: async (resp) => {
          try {
            if (!resp.credential) throw new Error("Google sign-in cancelled.");
            const auth = await googleLoginApi({ idToken: resp.credential });
            setSession(auth);
            onSuccess?.();
          } catch (err) {
            setError(getApiErrorMessage(err));
          } finally {
            setLoading(false);
          }
        },
      });
      googleObj.accounts.id.prompt();
      return;
    }

    // Local/dev fallback when NEXT_PUBLIC_GOOGLE_CLIENT_ID is not configured
    setShowDevModal(true);
  }

  async function handleDevSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const auth = await googleLoginApi({
        email: email.trim(),
        fullName: fullName.trim() || undefined,
      });
      setSession(auth);
      setShowDevModal(false);
      onSuccess?.();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleGoogleClick}
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-3 rounded-lg border border-[#EAECF0] bg-white px-4 py-3 text-sm font-semibold text-[#171923] hover:bg-[#F8F9FC] disabled:opacity-60"
      >
        {loading ? (
          <Loader2 size={17} className="animate-spin text-[#635BDB]" />
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z" />
          </svg>
        )}
        {label}
      </button>

      {error && !showDevModal && (
        <p className="mt-2 text-xs text-red-600">{error}</p>
      )}

      {showDevModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#171923]">
              Google Sign-In (Local Mode)
            </h3>
            <p className="mt-1 text-xs text-[#667085]">
              Set <code className="font-mono">NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> for live Google OAuth popup. Enter your Google details to continue testing:
            </p>
            <form onSubmit={handleDevSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                placeholder="Full name (for Offer Letter & Certificate)"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full rounded-lg border border-[#EAECF0] px-3 py-2.5 text-sm outline-none focus:border-[#635BDB]"
              />
              <input
                type="email"
                placeholder="you@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-[#EAECF0] px-3 py-2.5 text-sm outline-none focus:border-[#635BDB]"
              />
              {error && <p className="text-xs text-red-600">{error}</p>}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowDevModal(false)}
                  className="flex-1 rounded-lg border border-[#EAECF0] px-3 py-2.5 text-sm font-medium text-[#344054]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-lg bg-[#635BDB] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#5148C7] disabled:opacity-60"
                >
                  {loading ? "Signing in..." : "Continue"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
