"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Copy, QrCode, Smartphone } from "lucide-react";

import { getApiErrorMessage } from "@/lib/api";
import { submitUpiPayment } from "@/lib/platform-api";
import type {
  BillingConfigResponse,
  PaymentStatusResponse,
} from "@/types/internship";

interface GpayQrPanelProps {
  config: BillingConfigResponse | null;
  payment: PaymentStatusResponse;
  onUpdated: (p: PaymentStatusResponse) => void;
}

export default function GpayQrPanel({
  config,
  payment,
  onUpdated,
}: GpayQrPanelProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [upiUtr, setUpiUtr] = useState(payment.upiUtr ?? "");
  const [payerName, setPayerName] = useState(payment.payerName ?? payment.userName ?? "");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const upiId = config?.upiId || "your-upi-id@okaxis";
  const qrUrl =
    process.env.NEXT_PUBLIC_GPAY_QR_URL ||
    config?.qrImageUrl ||
    "/images/gpay-qr.png";

  async function copyUpi() {
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  async function handleSubmitUtr(e: FormEvent) {
    e.preventDefault();
    if (!payment.transactionRef) return;
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const updated = await submitUpiPayment({
        transactionRef: payment.transactionRef,
        upiUtr: upiUtr.trim(),
        payerName: payerName.trim(),
        note: note.trim() || undefined,
      });
      onUpdated(updated);
      setMessage(
        "UTR submitted! Once admin verifies your Google Pay payment, your enrollment & offer letter will unlock automatically."
      );
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (payment.status === "paid" || payment.status === "not-required") {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800 flex items-center gap-2">
        <CheckCircle2 size={18} className="shrink-0" />
        Payment verified! Your internship and offer letter are unlocked.
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[#DCD9FF] bg-[#F8F7FF] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase text-[#635BDB]">
            Google Pay / UPI Scanner
          </p>
          <p className="text-lg font-bold text-[#171923]">
            {payment.currency} {payment.amount}
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#635BDB] border border-[#DCD9FF]">
          Order: {payment.transactionRef}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center rounded-xl bg-white p-4 border border-[#EAECF0]">
        <div className="flex h-44 w-44 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#EAECF0] bg-[#F8F9FC]">
          {!imgFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrUrl}
              alt="Google Pay UPI QR Code"
              className="h-full w-full object-contain p-2"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div className="p-3 text-center">
              <QrCode size={48} className="mx-auto text-[#a7a1ff]" />
              <p className="mt-2 text-[11px] text-[#98a2b3]">
                Pay via UPI ID or tap &ldquo;Open in UPI App&rdquo;
              </p>
            </div>
          )}
        </div>

        <div className="flex-1 space-y-2 text-sm w-full">
          <p className="font-semibold text-[#171923]">
            Scan with Google Pay, PhonePe, or Paytm
          </p>
          <p className="text-xs text-[#667085]">
            Pay exactly{" "}
            <strong>
              {payment.currency} {payment.amount}
            </strong>{" "}
            to <strong>{config?.merchantName || "Skillenv"}</strong>.
          </p>
          <div className="flex items-center gap-2 rounded-lg bg-[#F8F9FC] px-3 py-2 border border-[#EAECF0]">
            <span className="font-mono text-xs text-[#171923] truncate flex-1">
              {upiId}
            </span>
            <button
              type="button"
              onClick={copyUpi}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#635BDB]"
            >
              <Copy size={13} />
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          {payment.qrPayload && (
            <a
              href={payment.qrPayload}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#635BDB] hover:underline"
            >
              <Smartphone size={14} />
              Open in UPI App (Mobile)
            </a>
          )}
        </div>
      </div>

      {payment.status === "pending_verification" ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <strong>Awaiting Admin Verification:</strong> UTR{" "}
          <code className="font-mono">{payment.upiUtr}</code> submitted. Your offer letter will appear in your dashboard once verified.
        </div>
      ) : (
        <form onSubmit={handleSubmitUtr} className="space-y-3">
          {payment.rejectionReason && (
            <p className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
              Previous submission rejected: {payment.rejectionReason}
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={upiUtr}
              onChange={(e) => setUpiUtr(e.target.value)}
              placeholder="12-digit GPay UTR / Ref No."
              required
              minLength={6}
              className="rounded-xl border border-[#EAECF0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#635BDB]"
            />
            <input
              value={payerName}
              onChange={(e) => setPayerName(e.target.value)}
              placeholder="Payer Name (as in GPay)"
              required
              className="rounded-xl border border-[#EAECF0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#635BDB]"
            />
          </div>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional note / screenshot link"
            className="w-full rounded-xl border border-[#EAECF0] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#635BDB]"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          {message && <p className="text-xs text-green-700">{message}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#635BDB] px-4 py-3 text-sm font-semibold text-white hover:bg-[#5148C7] disabled:opacity-60"
          >
            {busy ? "Submitting..." : "I Have Paid — Submit UTR for Verification"}
          </button>
        </form>
      )}
    </div>
  );
}
