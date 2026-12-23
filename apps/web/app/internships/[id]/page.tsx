"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  Loader2,
} from "lucide-react";

import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { useAuth } from "@/components/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/api";
import { getInternshipIcon } from "@/lib/internship-icon";
import {
  enrollInInternship,
  getCurriculumDays,
  getInternshipById,
  getMyEnrollments,
} from "@/lib/platform-api";
import type {
  CurriculumDayResponse,
  InternshipResponse,
} from "@/types/internship";

export default function InternshipDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const [internship, setInternship] = useState<InternshipResponse | null>(null);
  const [days, setDays] = useState<CurriculumDayResponse[]>([]);
  const [alreadyEnrolled, setAlreadyEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const id = params?.id;
    if (!id) return;

    let active = true;
    setLoading(true);
    setError("");

    Promise.all([getInternshipById(id), getCurriculumDays(id)])
      .then(async ([program, curriculum]) => {
        if (!active) return;
        setInternship(program);
        setDays(curriculum);

        if (isAuthenticated) {
          try {
            const enrollments = await getMyEnrollments();
            if (
              active &&
              enrollments.some((e) => e.internshipId === program.id)
            ) {
              setAlreadyEnrolled(true);
            }
          } catch {
            // ignore optional check
          }
        }
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [params?.id, isAuthenticated]);

  async function handleEnroll() {
    if (!internship) return;
    if (!isAuthenticated) {
      router.push("/auth/login");
      return;
    }

    setError("");
    setMessage("");
    setEnrolling(true);
    try {
      await enrollInInternship(internship.id);
      setAlreadyEnrolled(true);
      setMessage("Enrollment successful! Redirecting to your workspace...");
      router.push("/dashboard/internship");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setEnrolling(false);
    }
  }

  const Icon = getInternshipIcon(internship?.icon);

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
                <div className="flex flex-wrap items-start justify-between gap-6">
                  <div className="max-w-2xl">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-[#F0EEFF] p-3 text-[#635BDB]">
                        <Icon size={24} />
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
                  </div>

                  <div className="w-full max-w-xs rounded-2xl border border-[#EAECF0] bg-[#F8F9FC] p-5 space-y-4">
                    <div className="flex items-center gap-2 text-sm text-[#344054]">
                      <Clock3 size={17} className="text-[#635BDB]" />
                      Duration: <strong>{internship.duration}</strong>
                    </div>
                    <p className="text-xs text-[#667085]">{internship.price}</p>

                    {error && (
                      <p className="rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
                        {error}
                      </p>
                    )}
                    {message && (
                      <p className="rounded-lg bg-green-50 p-2.5 text-xs text-green-700">
                        {message}
                      </p>
                    )}

                    {alreadyEnrolled ? (
                      <Link
                        href="/dashboard/internship"
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-3 text-sm font-semibold text-white hover:bg-green-700"
                      >
                        <CheckCircle2 size={17} />
                        Go to My Internship
                      </Link>
                    ) : (
                      <button
                        onClick={handleEnroll}
                        disabled={enrolling}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#635BDB] px-4 py-3 text-sm font-semibold text-white hover:bg-[#5148C7] disabled:opacity-60"
                      >
                        {enrolling
                          ? "Enrolling..."
                          : isAuthenticated
                          ? "Enroll Now"
                          : "Sign in to Enroll"}
                        <ArrowRight size={17} />
                      </button>
                    )}
                  </div>
                </div>
              </section>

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
                        <span className="text-xs text-[#667085]">
                          {day.duration}
                        </span>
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
