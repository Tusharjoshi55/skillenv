"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, FileBadge, Loader2 } from "lucide-react";

import { getApiErrorMessage } from "@/lib/api";
import { downloadOfferLetter, getMyOfferLetters } from "@/lib/platform-api";
import type { OfferLetterResponse } from "@/types/internship";

export default function OfferLetterPage() {
  const [offers, setOffers] = useState<OfferLetterResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyCode, setBusyCode] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getMyOfferLetters()
      .then((data) => {
        if (!cancelled) setOffers(data);
      })
      .catch((err) => {
        if (!cancelled) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleDownload(offerCode: string) {
    setBusyCode(offerCode);
    setError("");
    try {
      const blob = await downloadOfferLetter(offerCode);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `offer-letter-${offerCode}.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusyCode(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-5 sm:p-8">
      <div>
        <p className="text-sm font-medium text-[#635BDB]">DOCUMENTS</p>
        <h1 className="mt-1 text-2xl font-bold text-[#171923] sm:text-3xl">
          Internship Offer Letters
        </h1>
        <p className="mt-2 text-sm text-[#667085]">
          Download your personalized internship offer letter issued after payment verification.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-3 text-sm text-[#667085]">
          <Loader2 size={18} className="animate-spin text-[#635BDB]" />
          Loading offer letters...
        </div>
      ) : offers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-10 text-center">
          <FileBadge size={36} className="mx-auto text-[#98A2B3]" />
          <h2 className="mt-4 font-bold text-[#171923]">No offer letters yet</h2>
          <p className="mt-2 text-sm text-[#667085]">
            Select an internship and complete Google Pay verification to receive your personalized offer letter.
          </p>
          <Link
            href="/internship"
            className="mt-5 inline-block rounded-xl bg-[#635BDB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5148C7]"
          >
            Explore Internships
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="rounded-2xl border border-[#EAECF0] bg-white p-6 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <span className="font-mono text-xs font-semibold text-[#635BDB]">
                  {offer.offerCode}
                </span>
                <h2 className="text-lg font-bold text-[#171923]">
                  {offer.internshipName}
                </h2>
                <p className="text-sm text-[#667085]">
                  Issued to <strong>{offer.studentName}</strong> · {offer.duration} · {offer.startDate} to {offer.endDate}
                </p>
              </div>
              <button
                onClick={() => handleDownload(offer.offerCode)}
                disabled={busyCode === offer.offerCode}
                className="inline-flex items-center gap-2 rounded-xl bg-[#635BDB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5148C7] disabled:opacity-60"
              >
                <Download size={16} />
                {busyCode === offer.offerCode ? "Downloading..." : "Download Offer Letter"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
