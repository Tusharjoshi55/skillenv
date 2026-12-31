"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  Code2,
  Globe,
  Loader2,
  PlayCircle,
  QrCode,
} from "lucide-react";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import CoursePreviewButton from "@/components/common/course-preview-button";
import GoogleSignInButton from "@/components/auth/google-sign-in-button";
import GpayQrPanel from "@/components/payment/gpay-qr-panel";
import { useAuth } from "@/components/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/api";
import {
  createBillingCheckout,
  getBillingConfig,
  getBillingStatus,
  getCurriculumDays,
  getInternshipById,
  getMyEnrollments,
  getVideoCourses,
} from "@/lib/platform-api";
import type {
  BillingConfigResponse,
  CurriculumDayResponse,
  InternshipResponse,
  PaymentStatusResponse,
  VideoCourseResponse,
} from "@/types/internship";

function renderProgramIcon(iconName?: string) {
  switch (iconName) {
    case "Globe":
      return <Globe size={24} />;
    case "BrainCircuit":
      return <BrainCircuit size={24} />;
    default:
      return <Code2 size={24} />;
  }
}

function InternshipDetailContent() {
  const params = useParams<{ id: string }>();
  const { isAuthenticated, user } = useAuth();

  const [internship, setInternship] = useState<InternshipResponse | null>(null);
  const [days, setDays] = useState<CurriculumDayResponse[]>([]);
  const [videos, setVideos] = useState<VideoCourseResponse[]>([]);
  const [billingConfig, setBillingConfig] = useState<BillingConfigResponse | null>(null);
  const [payment, setPayment] = useState<PaymentStatusResponse | null>(null);
  const [alreadyEnrolled, setAlreadyEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [startingPay, setStartingPay] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const id = params?.id;
    if (!id) return;
    let cancelled = false;

    async function load() {
      try {
        const [program, curriculum, videoList, cfg] = await Promise.all([
          getInternshipById(id),
          getCurriculumDays(id),
          getVideoCourses(id),
          getBillingConfig(),
        ]);
        if (cancelled) return;
        setInternship(program);
        setDays(curriculum);
        setVideos(videoList);
        setBillingConfig(cfg);

        if (isAuthenticated) {
          const [enrollments, payStatus] = await Promise.all([
            getMyEnrollments().catch(() => []),
            getBillingStatus(program.id).catch(() => null),
          ]);
          if (cancelled) return;
          setAlreadyEnrolled(enrollments.some((e) => e.internshipId === program.id));
          if (payStatus && payStatus.paymentId) {
            setPayment(payStatus);
          }
        }
      } catch (err) {
        if (!cancelled) setError(getApiErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [params?.id, isAuthenticated]);

  async function handleStartPayment() {
    if (!internship) return;
    setError("");
    setStartingPay(true);
    try {
      const order = await createBillingCheckout(internship.id);
      setPayment(order);
      if (order.status === "not-required" || order.status === "paid") {
        setAlreadyEnrolled(true);
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setStartingPay(false);
    }
  }

  return (
    <>
      <Navbar />

      <main className="min-h-[70vh] bg-[#F8F9FC] py-12">
        <div className="container space-y-8">
          <Link
            href="/internship"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#667085] hover:text-[#635BDB]"
          >
            <ArrowLeft size={16} />
            Back to internships
          </Link>

          {loading ? (
            <div className="flex items-center gap-3 rounded-2xl border border-[#EAECF0] bg-white p-10 text-sm text-[#667085]">
              <Loader2 size={20} className="animate-spin text-[#635BDB]" />
              Loading internship details...
            </div>
          ) : error && !internship ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
              {error}
            </div>
          ) : internship ? (
            <>
              <section className="rounded-2xl border border-[#EAECF0] bg-white p-6 sm:p-8">
                <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-[#F0EEFF] p-3 text-[#635BDB]">
                        {renderProgramIcon(internship.icon)}
                      </div>
                      <span className="rounded-full bg-[#F0EEFF] px-3 py-1 text-xs font-semibold text-[#635BDB]">
                        {internship.difficulty}
                      </span>
                    </div>

                    <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#635BDB]">
                      {internship.category}
                    </p>
                    <h1 className="mt-2 text-3xl font-bold text-[#171923]">
                      {internship.title}
                    </h1>
                    <p className="mt-3 text-sm leading-7 text-[#667085]">
                      {internship.description}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {internship.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-[#EAECF0] bg-[#FAFAFC] px-3 py-1.5 text-xs text-[#475467]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="mt-6 grid grid-cols-3 gap-3">
                      <div className="rounded-xl border border-[#232735] bg-[#0d1017] p-3">
                        <p className="text-[11px] text-[#9aa4b2]">Format</p>
                        <p className="mt-1 text-xs font-semibold text-[#f4f5f8]">Self-paced + Projects</p>
                      </div>
                      <div className="rounded-xl border border-[#232735] bg-[#0d1017] p-3">
                        <p className="text-[11px] text-[#9aa4b2]">Offer Letter</p>
                        <p className="mt-1 text-xs font-semibold text-[#f4f5f8]">Included</p>
                      </div>
                      <div className="rounded-xl border border-[#232735] bg-[#0d1017] p-3">
                        <p className="text-[11px] text-[#9aa4b2]">Certificate</p>
                        <p className="mt-1 text-xs font-semibold text-[#f4f5f8]">GitHub-Verified</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#1f2636] bg-[#0d111a] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#cbd5e1]">
                      <span className="flex items-center gap-2">
                        <Clock3 size={17} className="text-[#a7a1ff]" />
                        <strong>{internship.duration}</strong>
                      </span>
                      <div className="text-right">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                          New Year Sale
                        </span>
                        <span className="mr-1.5 text-xs text-[#667085] line-through">
                          INR 499
                        </span>
                        <strong className="text-lg text-[#f3f4f8]">
                          {billingConfig?.currency || "INR"} {internship.certificationFee}
                        </strong>
                      </div>
                    </div>

                    <CoursePreviewButton title="Preview how it works" />

                    {error && (
                      <p className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
                        {error}
                      </p>
                    )}

                    {alreadyEnrolled ? (
                      <div className="space-y-2.5">
                        <div className="rounded-xl bg-green-50 border border-green-200 p-3 text-xs text-green-800 flex items-center gap-2">
                          <CheckCircle2 size={16} />
                          You are enrolled in this internship!
                        </div>
                        <Link
                          href="/dashboard/internship"
                          className="flex w-full items-center justify-center rounded-xl bg-[#16A34A] px-4 py-3 text-sm font-semibold text-white hover:bg-green-700"
                        >
                          Go to My Internship
                        </Link>
                        <Link
                          href="/dashboard/offer-letter"
                          className="flex w-full items-center justify-center rounded-xl border border-[#635BDB] px-4 py-2.5 text-sm font-semibold text-[#635BDB] hover:bg-[#F0EFFF]"
                        >
                          Download Offer Letter
                        </Link>
                      </div>
                    ) : !isAuthenticated ? (
                      <div className="space-y-3">
                        <p className="text-xs text-[#667085]">
                          Step 1: Sign in with Google to continue to Google Pay payment and receive your Offer Letter.
                        </p>
                        <GoogleSignInButton label="Sign in with Google to Apply" />
                        <Link
                          href="/auth/login"
                          className="block text-center text-xs font-medium text-[#635BDB] hover:underline"
                        >
                          Or sign in with email &amp; password
                        </Link>
                      </div>
                    ) : payment ? (
                      <GpayQrPanel
                        config={billingConfig}
                        payment={payment}
                        onUpdated={(updated) => setPayment(updated)}
                      />
                    ) : (
                      <div className="space-y-3">
                        <p className="text-xs text-[#667085]">
                          Signed in as <strong>{user?.fullName}</strong> ({user?.email}).
                        </p>
                        <button
                          onClick={handleStartPayment}
                          disabled={startingPay}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#635BDB] px-4 py-3 text-sm font-semibold text-white hover:bg-[#5148C7] disabled:opacity-60"
                        >
                          <QrCode size={17} />
                          {startingPay
                            ? "Opening Google Pay QR..."
                            : "Pay with Google Pay Scanner"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {videos.length > 0 && (
                <section className="rounded-2xl border border-[#EAECF0] bg-white p-6 sm:p-8">
                  <div className="flex items-center gap-2 mb-5">
                    <PlayCircle size={20} className="text-[#635BDB]" />
                    <h2 className="text-xl font-bold text-[#171923]">
                      Video Course Modules ({videos.length})
                    </h2>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {videos.map((v) => (
                      <div key={v.id} className="rounded-xl border border-[#EAECF0] p-4">
                        <p className="text-xs font-semibold text-[#635BDB]">
                          MODULE {v.moduleOrder} · {v.duration}
                        </p>
                        <h3 className="mt-1 font-semibold text-[#171923]">{v.title}</h3>
                        {v.description && (
                          <p className="mt-1 text-xs text-[#667085]">{v.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <section className="rounded-2xl border border-[#EAECF0] bg-white p-6 sm:p-8">
                <div className="flex items-center gap-2 mb-5">
                  <BookOpen size={20} className="text-[#635BDB]" />
                  <h2 className="text-xl font-bold text-[#171923]">
                    Curriculum Preview
                  </h2>
                </div>

                {days.length === 0 ? (
                  <p className="text-sm text-[#667085]">
                    Detailed daily curriculum modules for this track are coming soon.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {days.map((day) => (
                      <div
                        key={day.id}
                        className="rounded-xl border border-[#EAECF0] p-4 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#635BDB]">
                            DAY {day.day}
                          </p>
                          <h3 className="mt-1 font-semibold text-[#171923]">
                            {day.title}
                          </h3>
                          <p className="mt-1 text-xs text-[#667085]">
                            {day.topics.join(" · ")}
                          </p>
                        </div>
                        <span className="text-xs text-[#667085]">{day.duration}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          ) : null}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default function InternshipDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#090b10] text-sm text-[#9aa4b2]">
          <Loader2 size={20} className="mr-2 animate-spin text-[#9c95ff]" />
          Loading internship...
        </div>
      }
    >
      <InternshipDetailContent />
    </Suspense>
  );
}
