"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  FileText,
  Loader2,
  PlayCircle,
  Target,
} from "lucide-react";

import { getApiErrorMessage } from "@/lib/api";
import {
  completeCurriculumDay,
  getCompletedDays,
  getCurrentEnrollment,
  getCurriculumDays,
  getVideoCourses,
} from "@/lib/platform-api";
import type {
  CurriculumDayResponse,
  EnrollmentResponse,
  VideoCourseResponse,
} from "@/types/internship";

export default function InternshipPage() {
  const [enrollment, setEnrollment] = useState<EnrollmentResponse | null>(null);
  const [days, setDays] = useState<CurriculumDayResponse[]>([]);
  const [videos, setVideos] = useState<VideoCourseResponse[]>([]);
  const [completedDays, setCompletedDays] = useState<number[]>([]);
  const [selectedDay, setSelectedDay] = useState(1);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [error, setError] = useState("");
  const [notEnrolled, setNotEnrolled] = useState(false);

  useEffect(() => {
    let active = true;
    getCurrentEnrollment()
      .then(async (current) => {
        if (!active) return;
        setEnrollment(current);
        const [curriculum, completed, videoList] = await Promise.all([
          getCurriculumDays(current.internshipId),
          getCompletedDays(current.id),
          getVideoCourses(current.internshipId).catch(() => []),
        ]);
        if (!active) return;
        setDays(curriculum);
        setCompletedDays(completed);
        setVideos(videoList);
        if (curriculum.length > 0) {
          const match = curriculum.find((d) => d.day === current.currentDay);
          setSelectedDay(match ? match.day : curriculum[0].day);
        }
      })
      .catch((err) => {
        if (!active) return;
        const msg = getApiErrorMessage(err);
        if (msg.toLowerCase().includes("no active internship")) {
          setNotEnrolled(true);
        } else {
          setError(msg);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleMarkComplete() {
    if (!enrollment) return;
    setMarking(true);
    setError("");
    try {
      const updated = await completeCurriculumDay(enrollment.id, selectedDay);
      setEnrollment(updated);
      setCompletedDays((prev) =>
        prev.includes(selectedDay) ? prev : [...prev, selectedDay].sort((a, b) => a - b)
      );
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setMarking(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-3 p-8 text-sm text-[#667085]">
        <Loader2 size={20} className="animate-spin text-[#635BDB]" />
        Loading curriculum...
      </div>
    );
  }

  if (notEnrolled) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <div className="rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-10 text-center">
          <h1 className="text-2xl font-bold text-[#171923]">
            Enroll to start learning
          </h1>
          <p className="mt-2 text-sm text-[#667085]">
            You do not have an active internship enrollment yet.
          </p>
          <Link
            href="/internship"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#635BDB] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5148C7]"
          >
            Explore Internships
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    );
  }

  if (!enrollment) {
    return (
      <div className="p-8">
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error || "Unable to load internship."}
        </div>
      </div>
    );
  }

  const lesson = days.find((item) => item.day === selectedDay) ?? null;
  const totalDays = enrollment.durationDays || 30;
  const progress = Math.min(
    100,
    Math.round((completedDays.length / Math.max(1, totalDays)) * 100)
  );
  const isSelectedCompleted = completedDays.includes(selectedDay);
  const selectedIndex = days.findIndex((d) => d.day === selectedDay);

  return (
    <div className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">
      {/* Page heading */}
      <div>
        <p className="text-sm font-medium text-[#635BDB]">MY LEARNING</p>
        <h1 className="mt-2 text-2xl font-bold text-[#171923] sm:text-3xl">
          My Internship
        </h1>
        <p className="mt-2 text-sm text-[#667085]">
          Follow your curriculum and complete each day&apos;s learning activities.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Internship overview */}
      <section className="rounded-2xl border border-[#EAECF0] bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="rounded-full bg-[#F0EFFF] px-3 py-1 text-xs font-semibold text-[#635BDB]">
              {enrollment.status === "ACTIVE" ? "Active Internship" : enrollment.status}
            </span>

            <h2 className="mt-4 text-xl font-bold text-[#171923]">
              {enrollment.internshipTitle}
            </h2>

            <p className="mt-2 text-sm text-[#667085]">
              {enrollment.difficulty} · {enrollment.duration} ·{" "}
              {enrollment.skills.join(", ")}
            </p>
          </div>

          <div className="rounded-xl bg-[#F8F9FC] p-4 text-center">
            <p className="text-xs text-[#667085]">Current day</p>
            <p className="mt-1 text-2xl font-bold text-[#635BDB]">
              {enrollment.currentDay}
              <span className="text-sm text-[#98A2B3]"> / {totalDays}</span>
            </p>
          </div>
        </div>

        <div className="mt-6">
          <div className="mb-2 flex justify-between text-sm">
            <span className="font-medium text-[#344054]">
              Curriculum progress ({completedDays.length} days completed)
            </span>
            <span className="font-semibold text-[#635BDB]">{progress}%</span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-[#EAECF0]">
            <div
              className="h-full rounded-full bg-[#635BDB] transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </section>

      {videos.length > 0 && (
        <section className="rounded-2xl border border-[#EAECF0] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <PlayCircle size={20} className="text-[#635BDB]" />
            <h2 className="font-bold text-[#171923]">Video Courses</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => (
              <div key={v.id} className="overflow-hidden rounded-xl border border-[#EAECF0] bg-[#F8F9FC]">
                <div className="aspect-video bg-black">
                  <iframe
                    src={v.videoUrl}
                    title={v.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
                <div className="p-3.5">
                  <p className="text-[11px] font-semibold text-[#635BDB]">
                    MODULE {v.moduleOrder} · {v.duration}
                  </p>
                  <h3 className="mt-1 text-sm font-bold text-[#171923]">{v.title}</h3>
                  {v.description && (
                    <p className="mt-1 text-xs text-[#667085]">{v.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {days.length === 0 ? (
        <div className="rounded-2xl border border-[#EAECF0] bg-white p-8 text-center text-sm text-[#667085]">
          Curriculum lessons for this internship will be added soon.
        </div>
      ) : (
        <section className="grid items-start gap-6 lg:grid-cols-[280px_1fr]">
          {/* Curriculum sidebar */}
          <aside className="rounded-2xl border border-[#EAECF0] bg-white p-5">
            <div className="mb-5 flex items-center gap-2">
              <BookOpen size={19} className="text-[#635BDB]" />
              <h2 className="font-bold text-[#171923]">Curriculum</h2>
            </div>

            <div className="space-y-2">
              {days.map((day) => {
                const active = selectedDay === day.day;
                const done = completedDays.includes(day.day);

                return (
                  <button
                    key={day.day}
                    onClick={() => setSelectedDay(day.day)}
                    className={`w-full rounded-xl p-3 text-left transition ${
                      active
                        ? "bg-[#F0EFFF] text-[#635BDB]"
                        : "text-[#667085] hover:bg-[#F8F9FC]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                          done
                            ? "bg-[#ECFDF3] text-[#16A34A]"
                            : active
                            ? "bg-[#635BDB] text-white"
                            : "bg-[#F2F4F7] text-[#667085]"
                        }`}
                      >
                        {done ? <CheckCircle2 size={16} /> : day.day}
                      </div>

                      <div className="min-w-0">
                        <p className="text-xs font-semibold">Day {day.day}</p>
                        <p className="mt-1 truncate text-sm font-medium">
                          {day.title}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Lesson content */}
          {lesson && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#EAECF0] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-[#635BDB]">
                    DAY {lesson.day}
                  </span>

                  <span className="flex items-center gap-2 text-xs text-[#667085]">
                    <Clock3 size={15} />
                    {lesson.duration}
                  </span>
                </div>

                <h2 className="mt-3 text-2xl font-bold text-[#171923]">
                  {lesson.title}
                </h2>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-[#667085]">
                    Study the following concepts before attempting the practical task.
                  </p>

                  <button
                    onClick={handleMarkComplete}
                    disabled={marking || isSelectedCompleted}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                      isSelectedCompleted
                        ? "bg-[#ECFDF3] text-[#16A34A]"
                        : "bg-[#635BDB] text-white hover:bg-[#5148C7] disabled:opacity-60"
                    }`}
                  >
                    <CheckCircle2 size={15} />
                    {isSelectedCompleted
                      ? "Day Completed"
                      : marking
                      ? "Saving..."
                      : "Mark Day Complete"}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[#EAECF0] bg-white p-6">
                <div className="mb-5 flex items-center gap-2">
                  <BookOpen size={19} className="text-[#635BDB]" />
                  <h3 className="font-bold text-[#171923]">Topics to Learn</h3>
                </div>

                <div className="space-y-3">
                  {lesson.topics.map((topic, index) => (
                    <div
                      key={topic}
                      className="flex items-center gap-3 rounded-xl bg-[#F8F9FC] p-3"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0EFFF] text-xs font-bold text-[#635BDB]">
                        {index + 1}
                      </span>
                      <p className="text-sm font-medium text-[#344054]">
                        {topic}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#EAECF0] bg-white p-6">
                <div className="mb-5 flex items-center gap-2">
                  <FileText size={19} className="text-[#635BDB]" />
                  <h3 className="font-bold text-[#171923]">Learning Notes</h3>
                </div>

                <div className="space-y-4">
                  {lesson.notes.map((note, index) => (
                    <div key={index} className="flex gap-3">
                      <CheckCircle2
                        size={18}
                        className="mt-0.5 shrink-0 text-[#16A34A]"
                      />
                      <p className="text-sm leading-7 text-[#475467]">{note}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#EAECF0] bg-white p-6">
                <h3 className="mb-4 font-bold text-[#171923]">
                  Learning Resources
                </h3>

                <div className="space-y-3">
                  {lesson.resources.map((resource) => (
                    <a
                      key={resource.url}
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-[#EAECF0] p-4 text-sm font-medium text-[#344054] hover:border-[#635BDB]"
                    >
                      {resource.title}
                      <ExternalLink size={16} className="text-[#635BDB]" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#DCD9FF] bg-[#F8F7FF] p-6">
                <div className="flex items-center gap-2">
                  <Target size={20} className="text-[#635BDB]" />
                  <h3 className="font-bold text-[#171923]">
                    Today&apos;s Practical Task
                  </h3>
                </div>

                <p className="mt-4 text-sm leading-7 text-[#475467]">
                  {lesson.practicalTask}
                </p>

                <Link
                  href="/dashboard/tasks"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#635BDB] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5148C7]"
                >
                  Go to Daily Tasks
                  <PlayCircle size={17} />
                </Link>
              </div>

              <div className="flex justify-between gap-3">
                <button
                  disabled={selectedIndex <= 0}
                  onClick={() => setSelectedDay(days[selectedIndex - 1].day)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#EAECF0] bg-white px-4 py-3 text-sm font-medium text-[#344054] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                  Previous Day
                </button>

                <button
                  disabled={selectedIndex < 0 || selectedIndex >= days.length - 1}
                  onClick={() => setSelectedDay(days[selectedIndex + 1].day)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#635BDB] px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next Day
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
