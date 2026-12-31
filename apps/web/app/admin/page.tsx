"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  LayoutDashboard,
  Loader2,
  PlayCircle,
  Plus,
  ShieldAlert,
  Trash2,
  Upload,
  Users,
  XCircle,
} from "lucide-react";

import DashboardGuard from "@/components/dashboard/dashboard-guard";
import { useAuth } from "@/components/providers/auth-provider";
import { API_BASE_URL, getApiErrorMessage } from "@/lib/api";
import {
  createInternshipAdmin,
  createMaterialAdmin,
  createVideoAdmin,
  deleteInternshipAdmin,
  deleteMaterialAdmin,
  deleteVideoAdmin,
  getAdminAllPayments,
  getAdminInternships,
  getAdminMaterials,
  getAdminOverview,
  getAdminUsers,
  getAdminVideos,
  getPendingReviewsAdmin,
  reviewSubmissionAdmin,
  updateInternshipAdmin,
  updateMaterialAdmin,
  uploadAdminFile,
  verifyPaymentAdmin,
} from "@/lib/platform-api";
import type {
  AdminOverviewResponse,
  CurriculumDayResponse,
  InternshipResponse,
  PaymentStatusResponse,
  UserResponse,
  VideoCourseResponse,
} from "@/types/internship";

type Tab = "overview" | "users" | "billing" | "courses" | "videos" | "materials" | "reviews";

function AdminConsole() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("overview");
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [courses, setCourses] = useState<InternshipResponse[]>([]);
  const [videos, setVideos] = useState<VideoCourseResponse[]>([]);
  const [materials, setMaterials] = useState<CurriculumDayResponse[]>([]);
  const [payments, setPayments] = useState<PaymentStatusResponse[]>([]);
  const [reviews, setReviews] = useState<{
    tasks: Array<{ submissionId: number; studentEmail: string; taskTitle: string; githubUrl: string; submittedAt: string }>;
    milestones: Array<{ progressId: number; studentEmail: string; milestoneTitle: string; submittedAt: string }>;
    projects: Array<{ submissionId: number; studentEmail: string; projectTitle: string; githubUrl: string; documentationUrl: string; submittedAt: string }>;
  }>({ tasks: [], milestones: [], projects: [] });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Course form
  const [editingCourseId, setEditingCourseId] = useState<number | null>(null);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseSlug, setCourseSlug] = useState("");
  const [courseCategory, setCourseCategory] = useState("Backend Development");
  const [courseDifficulty, setCourseDifficulty] = useState("Intermediate");
  const [courseDays, setCourseDays] = useState(30);
  const [courseFee, setCourseFee] = useState(99);
  const [courseSkills, setCourseSkills] = useState("Java, Spring Boot, PostgreSQL");
  const [courseDesc, setCourseDesc] = useState("");

  // Video form
  const [videoInternshipId, setVideoInternshipId] = useState<number>(1);
  const [videoOrder, setVideoOrder] = useState(1);
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoDuration, setVideoDuration] = useState("20 min");
  const [videoDesc, setVideoDesc] = useState("");

  // Material form
  const [editingMatId, setEditingMatId] = useState<number | null>(null);
  const [matInternshipId, setMatInternshipId] = useState<number>(1);
  const [matDay, setMatDay] = useState(6);
  const [matTitle, setMatTitle] = useState("");
  const [matDuration, setMatDuration] = useState("2 hours");
  const [matTopics, setMatTopics] = useState("");
  const [matNotes, setMatNotes] = useState("");
  const [matTask, setMatTask] = useState("");
  const [matResTitle, setMatResTitle] = useState("Study Guide");
  const [matResUrl, setMatResUrl] = useState("");

  const refresh = useCallback(async () => {
    setError("");
    try {
      const [ov, us, cs, vs, ps, rv] = await Promise.all([
        getAdminOverview(),
        getAdminUsers(),
        getAdminInternships(),
        getAdminVideos(),
        getAdminAllPayments(),
        getPendingReviewsAdmin(),
      ]);
      setOverview(ov);
      setUsers(us);
      setCourses(cs);
      setVideos(vs);
      setPayments(ps);
      setReviews(rv);
      const selectedCourseId = cs.some((c) => c.id === matInternshipId) ? matInternshipId : cs[0]?.id;
      if (selectedCourseId) {
        const mats = await getAdminMaterials(selectedCourseId).catch(() => []);
        setMaterials(mats);
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [matInternshipId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (user?.role === "ADMIN") void refresh();
      else setLoading(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [user?.role, refresh]);

  if (user?.role !== "ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090b10] p-6">
        <div className="max-w-md rounded-2xl border border-[#232735] bg-[#12151f] p-8 text-center">
          <ShieldAlert size={36} className="mx-auto text-red-400" />
          <h1 className="mt-4 text-xl font-bold text-[#f4f5f8]">Admin Access Required</h1>
          <p className="mt-2 text-sm text-[#9aa4b2]">
            Signed in as {user?.email} ({user?.role}). Sign in with an ADMIN account to open the dashboard.
          </p>
          <Link href="/dashboard" className="mt-5 inline-block rounded-xl bg-[#7c74ff] px-5 py-2.5 text-sm font-semibold text-white">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const origin = API_BASE_URL.replace(/\/api\/v1$/, "");
  const pendingCount = payments.filter((p) => p.status === "pending_verification").length;

  async function handleFileUpload(file: File | undefined, onUrl: (url: string) => void) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const res = await uploadAdminFile(file);
      onUrl(origin + res.url);
      setMessage(`Uploaded: ${res.originalName}`);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  async function handleAddCourse(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const payload = {
      slug: courseSlug.trim() || courseTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      title: courseTitle.trim(),
      category: courseCategory.trim(),
      description: courseDesc.trim(),
      difficulty: courseDifficulty,
      duration: `${courseDays} Days`,
      durationDays: Number(courseDays),
      skills: courseSkills.split(",").map((s) => s.trim()).filter(Boolean),
      price: `New Year Offer: ₹${courseFee} (was ₹499)`,
      icon: "Code",
      certificationFee: Number(courseFee),
      published: true,
    };
    try {
      if (editingCourseId) {
        await updateInternshipAdmin(editingCourseId, payload);
        setMessage("Course updated.");
      } else {
        await createInternshipAdmin(payload);
        setMessage("Course added.");
      }
      setEditingCourseId(null);
      setCourseTitle("");
      setCourseSlug("");
      setCourseDesc("");
      await refresh();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleAddVideo(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await createVideoAdmin({
        internshipId: Number(videoInternshipId),
        moduleOrder: Number(videoOrder),
        title: videoTitle.trim(),
        description: videoDesc.trim() || undefined,
        videoUrl: videoUrl.trim(),
        duration: videoDuration.trim(),
        published: true,
      });
      setVideoTitle("");
      setVideoUrl("");
      setVideoDesc("");
      setMessage("Video module saved.");
      await refresh();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleAddMaterial(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const payload = {
      day: Number(matDay),
      title: matTitle.trim(),
      duration: matDuration.trim(),
      topics: matTopics.split("\n").map((s) => s.trim()).filter(Boolean),
      notes: matNotes.split("\n").map((s) => s.trim()).filter(Boolean),
      practicalTask: matTask.trim(),
      resources: matResUrl.trim() ? [{ title: matResTitle.trim() || "Material", url: matResUrl.trim() }] : [],
    };
    try {
      if (editingMatId) {
        await updateMaterialAdmin(editingMatId, payload);
        setMessage("Study material updated.");
      } else {
        await createMaterialAdmin(Number(matInternshipId), payload);
        setMessage("Study material added.");
      }
      setEditingMatId(null);
      setMatTitle("");
      setMatTopics("");
      setMatNotes("");
      setMatTask("");
      setMatResUrl("");
      await refresh();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleVerifyPayment(paymentId: number, approve: boolean) {
    setError("");
    setMessage("");
    try {
      const res = await verifyPaymentAdmin(paymentId, {
        approve,
        reason: approve ? undefined : "UTR not matched.",
      });
      setMessage(approve ? `Approved! Offer letter: ${res.offerCode}` : "Payment rejected.");
      await refresh();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleReview(type: "tasks" | "milestones" | "projects", id: number, decision: string) {
    setError("");
    setMessage("");
    try {
      await reviewSubmissionAdmin(type, id, {
        decision,
        feedback: decision === "APPROVED" ? "Approved by admin." : "Please update and resubmit.",
      });
      setMessage(`Submission ${decision.toLowerCase()}.`);
      await refresh();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  const tabs: Array<{ id: Tab; label: string; icon: typeof LayoutDashboard }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: `Users (${users.length})`, icon: Users },
    { id: "billing", label: `Billing (${pendingCount})`, icon: CreditCard },
    { id: "courses", label: "Courses", icon: Plus },
    { id: "videos", label: "Videos", icon: PlayCircle },
    { id: "materials", label: "Study Material", icon: BookOpen },
    { id: "reviews", label: "Reviews", icon: ClipboardCheck },
  ];

  return (
    <div className="min-h-screen bg-[#090b10]">
      <header className="border-b border-[#232735] bg-[#12151f] px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase text-[#9c95ff]">SkillEnv Control Center</p>
          <h1 className="text-xl font-bold text-[#f4f5f8]">Admin Dashboard</h1>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-[#9aa4b2]">{user?.email}</span>
          <Link href="/dashboard" className="font-semibold text-[#9c95ff] hover:underline">
            Student View
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 p-6">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  tab === t.id
                    ? "bg-[#7c74ff] text-white"
                    : "border border-[#232735] bg-[#12151f] text-[#9aa4b2] hover:text-white"
                }`}
              >
                <Icon size={16} />
                {t.label}
              </button>
            );
          })}
        </div>

        {error && <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">{error}</div>}
        {message && <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">{message}</div>}

        {loading ? (
          <div className="flex items-center gap-3 text-sm text-[#9aa4b2]">
            <Loader2 size={18} className="animate-spin text-[#9c95ff]" />
            Loading admin data...
          </div>
        ) : (
          <>
            {tab === "overview" && overview && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Total Users", overview.totalUsers],
                  ["Courses", overview.totalInternships],
                  ["Videos", overview.totalVideos],
                  ["Enrollments", overview.totalEnrollments],
                  ["Pending GPay UTRs", overview.pendingPayments],
                  ["Paid Orders", overview.paidPayments],
                  ["Offer Letters", overview.offerLettersIssued],
                  ["Certificates", overview.certificatesIssued],
                ].map(([label, value]) => (
                  <div key={String(label)} className="rounded-2xl border border-[#232735] bg-[#12151f] p-5">
                    <p className="text-sm text-[#9aa4b2]">{label}</p>
                    <p className="mt-2 text-3xl font-bold text-[#f4f5f8]">{value}</p>
                  </div>
                ))}
              </div>
            )}

            {tab === "users" && (
              <div className="overflow-x-auto rounded-2xl border border-[#232735] bg-[#12151f]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#232735] text-xs uppercase text-[#9aa4b2]">
                    <tr>
                      <th className="p-4">Name</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Role</th>
                      <th className="p-4">Auth</th>
                      <th className="p-4">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-b border-[#1c2030] last:border-0">
                        <td className="p-4 font-semibold text-[#f4f5f8]">{u.fullName}</td>
                        <td className="p-4 text-[#9aa4b2]">{u.email}</td>
                        <td className="p-4"><span className="rounded-full bg-[#7c74ff]/15 px-2.5 py-1 text-xs font-semibold text-[#b8b3ff]">{u.role}</span></td>
                        <td className="p-4 text-xs text-[#9aa4b2]">{u.authProvider}</td>
                        <td className="p-4 text-xs text-[#9aa4b2]">{u.createdAt?.slice(0, 10)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === "billing" && (
              <div className="space-y-3">
                {payments.length === 0 ? (
                  <div className="rounded-2xl border border-[#232735] bg-[#12151f] p-8 text-center text-sm text-[#9aa4b2]">No billing records yet.</div>
                ) : (
                  payments.map((p) => (
                    <div key={p.paymentId} className="rounded-2xl border border-[#232735] bg-[#12151f] p-5 flex flex-wrap items-center justify-between gap-4">
                      <div className="space-y-1">
                        <p className="font-bold text-[#f4f5f8]">{p.userName} ({p.userEmail}) — {p.currency} {p.amount}</p>
                        <p className="text-xs text-[#9aa4b2]">
                          {p.internshipTitle} · Status: <strong className="uppercase text-[#b8b3ff]">{p.status}</strong> · UTR: <code className="font-mono">{p.upiUtr || "—"}</code> · Payer: {p.payerName || "—"}
                        </p>
                      </div>
                      {p.status === "pending_verification" && p.paymentId && (
                        <div className="flex gap-2">
                          <button onClick={() => handleVerifyPayment(p.paymentId!, true)} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white">
                            <CheckCircle2 size={14} /> Approve &amp; Offer Letter
                          </button>
                          <button onClick={() => handleVerifyPayment(p.paymentId!, false)} className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 px-3.5 py-2 text-xs font-semibold text-red-300">
                            <XCircle size={14} /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "courses" && (
              <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
                <form onSubmit={handleAddCourse} className="rounded-2xl border border-[#232735] bg-[#12151f] p-5 space-y-3 h-fit">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-[#f4f5f8]">{editingCourseId ? "Edit Course" : "Add Course"}</h2>
                    {editingCourseId && (
                      <button type="button" onClick={() => { setEditingCourseId(null); setCourseTitle(""); setCourseSlug(""); setCourseDesc(""); }} className="text-xs text-[#98a2b3] hover:text-white">
                        Cancel
                      </button>
                    )}
                  </div>
                  <input value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} placeholder="Course title" required className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  <input value={courseSlug} onChange={(e) => setCourseSlug(e.target.value)} placeholder="Slug (optional)" className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  <input value={courseCategory} onChange={(e) => setCourseCategory(e.target.value)} placeholder="Category" required className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  <div className="grid grid-cols-3 gap-2">
                    <select value={courseDifficulty} onChange={(e) => setCourseDifficulty(e.target.value)} className="rounded-lg border border-[#232735] px-2 py-2 text-sm">
                      <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
                    </select>
                    <input type="number" value={courseDays} onChange={(e) => setCourseDays(Number(e.target.value))} min={1} className="rounded-lg border border-[#232735] px-2 py-2 text-sm" />
                    <input type="number" value={courseFee} onChange={(e) => setCourseFee(Number(e.target.value))} min={0} className="rounded-lg border border-[#232735] px-2 py-2 text-sm" />
                  </div>
                  <input value={courseSkills} onChange={(e) => setCourseSkills(e.target.value)} placeholder="Skills (comma separated)" className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  <textarea value={courseDesc} onChange={(e) => setCourseDesc(e.target.value)} placeholder="Description" required rows={3} className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  <button type="submit" className="w-full rounded-xl bg-[#7c74ff] py-2.5 text-sm font-semibold text-white">{editingCourseId ? "Update Course" : "Create Course"}</button>
                </form>
                <div className="space-y-3">
                  {courses.map((c) => (
                    <div key={c.id} className="rounded-2xl border border-[#232735] bg-[#12151f] p-5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-[#9c95ff]">{c.category} · {c.difficulty}</p>
                        <h3 className="font-bold text-[#f4f5f8]">{c.title}</h3>
                        <p className="text-xs text-[#9aa4b2]">{c.duration} · INR {c.certificationFee}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCourseId(c.id);
                            setCourseTitle(c.title);
                            setCourseSlug(c.slug);
                            setCourseCategory(c.category);
                            setCourseDifficulty(c.difficulty);
                            setCourseDays(c.durationDays);
                            setCourseFee(c.certificationFee);
                            setCourseSkills(c.skills.join(", "));
                            setCourseDesc(c.description);
                          }}
                          className="rounded-lg border border-[#7c74ff]/40 px-3 py-1.5 text-xs font-semibold text-[#b8b3ff]"
                        >
                          Edit
                        </button>
                        <button onClick={async () => { await deleteInternshipAdmin(c.id); setMessage("Course deleted."); await refresh(); }} className="rounded-lg border border-red-500/40 p-2 text-red-400">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "videos" && (
              <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
                <form onSubmit={handleAddVideo} className="rounded-2xl border border-[#232735] bg-[#12151f] p-5 space-y-3 h-fit">
                  <h2 className="font-bold text-[#f4f5f8]">Upload Video Course</h2>
                  <select value={videoInternshipId} onChange={(e) => setVideoInternshipId(Number(e.target.value))} className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm">
                    {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" value={videoOrder} onChange={(e) => setVideoOrder(Number(e.target.value))} min={1} className="rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                    <input value={videoDuration} onChange={(e) => setVideoDuration(e.target.value)} placeholder="20 min" className="rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  </div>
                  <input value={videoTitle} onChange={(e) => setVideoTitle(e.target.value)} placeholder="Video title" required className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  <input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="YouTube embed URL or upload below" required className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#3a4056] p-2.5 text-xs text-[#9aa4b2] hover:border-[#7c74ff]">
                    <Upload size={14} /> {uploading ? "Uploading..." : "Upload Video File (MP4/WebM)"}
                    <input type="file" accept="video/*" className="hidden" onChange={(e) => void handleFileUpload(e.target.files?.[0], setVideoUrl)} />
                  </label>
                  <textarea value={videoDesc} onChange={(e) => setVideoDesc(e.target.value)} placeholder="Description" rows={2} className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  <button type="submit" className="w-full rounded-xl bg-[#7c74ff] py-2.5 text-sm font-semibold text-white">Save Video</button>
                </form>
                <div className="space-y-3">
                  {videos.map((v) => (
                    <div key={v.id} className="rounded-2xl border border-[#232735] bg-[#12151f] p-5 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#9c95ff]">{v.internshipTitle} · Module {v.moduleOrder} · {v.duration}</p>
                        <h3 className="font-bold text-[#f4f5f8] truncate">{v.title}</h3>
                        <p className="text-xs text-[#9aa4b2] truncate">{v.videoUrl}</p>
                      </div>
                      <button onClick={async () => { await deleteVideoAdmin(v.id); setMessage("Video removed."); await refresh(); }} className="rounded-lg border border-red-500/40 p-2 text-red-400">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "materials" && (
              <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
                <form onSubmit={handleAddMaterial} className="rounded-2xl border border-[#232735] bg-[#12151f] p-5 space-y-3 h-fit">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-[#f4f5f8]">{editingMatId ? "Edit Study Material" : "Add / Upload Study Material"}</h2>
                    {editingMatId && (
                      <button type="button" onClick={() => { setEditingMatId(null); setMatTitle(""); setMatTopics(""); setMatNotes(""); setMatTask(""); setMatResUrl(""); }} className="text-xs text-[#98a2b3] hover:text-white">
                        Cancel
                      </button>
                    )}
                  </div>
                  <select value={matInternshipId} onChange={(e) => setMatInternshipId(Number(e.target.value))} className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm">
                    {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="number" value={matDay} onChange={(e) => setMatDay(Number(e.target.value))} min={1} placeholder="Day #" className="rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                    <input value={matDuration} onChange={(e) => setMatDuration(e.target.value)} placeholder="2 hours" className="rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  </div>
                  <input value={matTitle} onChange={(e) => setMatTitle(e.target.value)} placeholder="Lesson title" required className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  <textarea value={matTopics} onChange={(e) => setMatTopics(e.target.value)} placeholder="Topics (one per line)" rows={2} className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  <textarea value={matNotes} onChange={(e) => setMatNotes(e.target.value)} placeholder="Notes (one per line)" rows={2} className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  <textarea value={matTask} onChange={(e) => setMatTask(e.target.value)} placeholder="Practical task" required rows={2} className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  <input value={matResTitle} onChange={(e) => setMatResTitle(e.target.value)} placeholder="Resource title (e.g., PDF Notes)" className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  <input value={matResUrl} onChange={(e) => setMatResUrl(e.target.value)} placeholder="Resource URL or upload PDF below" className="w-full rounded-lg border border-[#232735] px-3 py-2 text-sm" />
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#3a4056] p-2.5 text-xs text-[#9aa4b2] hover:border-[#7c74ff]">
                    <Upload size={14} /> {uploading ? "Uploading..." : "Upload Study Material (PDF/DOC/ZIP)"}
                    <input type="file" className="hidden" onChange={(e) => void handleFileUpload(e.target.files?.[0], setMatResUrl)} />
                  </label>
                  <button type="submit" className="w-full rounded-xl bg-[#7c74ff] py-2.5 text-sm font-semibold text-white">{editingMatId ? "Update Material" : "Save Material"}</button>
                </form>
                <div className="space-y-3">
                  {materials.map((m) => (
                    <div key={m.id} className="rounded-2xl border border-[#232735] bg-[#12151f] p-5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-[#9c95ff]">Day {m.day} · {m.duration}</p>
                        <h3 className="font-bold text-[#f4f5f8]">{m.title}</h3>
                        <p className="text-xs text-[#9aa4b2]">{m.topics.join(" · ")}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingMatId(m.id);
                            setMatDay(m.day);
                            setMatTitle(m.title);
                            setMatDuration(m.duration);
                            setMatTopics(m.topics.join("\n"));
                            setMatNotes(m.notes.join("\n"));
                            setMatTask(m.practicalTask);
                            setMatResTitle(m.resources[0]?.title || "Study Guide");
                            setMatResUrl(m.resources[0]?.url || "");
                          }}
                          className="rounded-lg border border-[#7c74ff]/40 px-3 py-1.5 text-xs font-semibold text-[#b8b3ff]"
                        >
                          Edit
                        </button>
                        <button onClick={async () => { await deleteMaterialAdmin(m.id); setMessage("Material deleted."); await refresh(); }} className="rounded-lg border border-red-500/40 p-2 text-red-400">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "reviews" && (
              <div className="space-y-3">
                {reviews.tasks.length === 0 && reviews.milestones.length === 0 && reviews.projects.length === 0 ? (
                  <div className="rounded-2xl border border-[#232735] bg-[#12151f] p-8 text-center text-sm text-[#9aa4b2]">No pending submissions.</div>
                ) : (
                  <>
                    {reviews.tasks.map((t) => (
                      <div key={`t-${t.submissionId}`} className="rounded-2xl border border-[#232735] bg-[#12151f] p-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-[#9c95ff]">TASK · {t.studentEmail}</p>
                          <p className="font-bold text-[#f4f5f8]">{t.taskTitle}</p>
                          <a href={t.githubUrl} target="_blank" rel="noreferrer" className="text-xs text-[#9c95ff] underline">{t.githubUrl}</a>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleReview("tasks", t.submissionId, "APPROVED")} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">Approve</button>
                          <button onClick={() => handleReview("tasks", t.submissionId, "REJECTED")} className="rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-semibold text-red-300">Reject</button>
                        </div>
                      </div>
                    ))}
                    {reviews.milestones.map((m) => (
                      <div key={`m-${m.progressId}`} className="rounded-2xl border border-[#232735] bg-[#12151f] p-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-[#9c95ff]">MILESTONE · {m.studentEmail}</p>
                          <p className="font-bold text-[#f4f5f8]">{m.milestoneTitle}</p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleReview("milestones", m.progressId, "APPROVED")} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">Approve</button>
                          <button onClick={() => handleReview("milestones", m.progressId, "REJECTED")} className="rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-semibold text-red-300">Reject</button>
                        </div>
                      </div>
                    ))}
                    {reviews.projects.map((p) => (
                      <div key={`p-${p.submissionId}`} className="rounded-2xl border border-[#232735] bg-[#12151f] p-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-[#9c95ff]">PROJECT · {p.studentEmail}</p>
                          <p className="font-bold text-[#f4f5f8]">{p.projectTitle}</p>
                          <a href={p.githubUrl} target="_blank" rel="noreferrer" className="text-xs text-[#9c95ff] underline">{p.githubUrl}</a>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleReview("projects", p.submissionId, "APPROVED")} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">Approve</button>
                          <button onClick={() => handleReview("projects", p.submissionId, "CHANGES_REQUIRED")} className="rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-semibold text-red-300">Request Changes</button>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default function AdminPage() {
  return (
    <DashboardGuard>
      <AdminConsole />
    </DashboardGuard>
  );
}
