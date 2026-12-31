import { api } from "@/lib/api";
import type {
  AdminOverviewResponse,
  BillingConfigResponse,
  CertificateResponse,
  CertificateVerificationResponse,
  CurriculumDayResponse,
  DashboardResponse,
  EnrollmentResponse,
  GitHubAnalysisResponse,
  InternshipResponse,
  MilestoneResponse,
  MilestoneWorkspaceResponse,
  NotificationResponse,
  OfferLetterResponse,
  PaymentStatusResponse,
  ProjectResponse,
  ProjectWorkspaceResponse,
  TaskResponse,
  TaskWorkspaceResponse,
  UserResponse,
  VideoCourseResponse,
} from "@/types/internship";

// Catalog & Content
export async function getInternships(params?: {
  category?: string;
  difficulty?: string;
  search?: string;
}): Promise<InternshipResponse[]> {
  const { data } = await api.get<InternshipResponse[]>("/internships", {
    params,
  });
  return data;
}

export async function getInternshipById(
  id: number | string
): Promise<InternshipResponse> {
  const { data } = await api.get<InternshipResponse>(`/internships/${id}`);
  return data;
}

export async function getCurriculumDays(
  internshipId: number | string
): Promise<CurriculumDayResponse[]> {
  const { data } = await api.get<CurriculumDayResponse[]>(
    `/internships/${internshipId}/days`
  );
  return data;
}

export async function getVideoCourses(
  internshipId: number | string
): Promise<VideoCourseResponse[]> {
  const { data } = await api.get<VideoCourseResponse[]>(
    `/internships/${internshipId}/videos`
  );
  return data;
}

// Enrollments & Dashboard
export async function enrollInInternship(
  internshipId: number
): Promise<EnrollmentResponse> {
  const { data } = await api.post<EnrollmentResponse>("/enrollments", {
    internshipId,
  });
  return data;
}

export async function getMyEnrollments(): Promise<EnrollmentResponse[]> {
  const { data } = await api.get<EnrollmentResponse[]>("/enrollments/me");
  return data;
}

export async function getCurrentEnrollment(): Promise<EnrollmentResponse> {
  const { data } = await api.get<EnrollmentResponse>("/enrollments/current");
  return data;
}

export async function getCompletedDays(
  enrollmentId: number
): Promise<number[]> {
  const { data } = await api.get<{ completedDays: number[] }>(
    `/enrollments/${enrollmentId}/days/completed`
  );
  return data.completedDays;
}

export async function completeCurriculumDay(
  enrollmentId: number,
  dayNumber: number
): Promise<EnrollmentResponse> {
  const { data } = await api.post<EnrollmentResponse>(
    `/enrollments/${enrollmentId}/days/${dayNumber}/complete`
  );
  return data;
}

export async function getDashboard(): Promise<DashboardResponse> {
  const { data } = await api.get<DashboardResponse>("/dashboard");
  return data;
}

// Daily Tasks
export async function getTasksWorkspace(params?: {
  internshipId?: number;
  status?: string;
  search?: string;
}): Promise<TaskWorkspaceResponse> {
  const { data } = await api.get<TaskWorkspaceResponse>("/tasks", { params });
  return data;
}

export async function startTask(taskId: number): Promise<TaskResponse> {
  const { data } = await api.patch<TaskResponse>(`/tasks/${taskId}/start`);
  return data;
}

export async function submitTask(
  taskId: number,
  payload: { githubUrl: string; notes?: string }
): Promise<TaskResponse> {
  const { data } = await api.post<TaskResponse>(
    `/tasks/${taskId}/submit`,
    payload
  );
  return data;
}

// Milestones
export async function getMilestonesWorkspace(
  internshipId?: number
): Promise<MilestoneWorkspaceResponse> {
  const { data } = await api.get<MilestoneWorkspaceResponse>("/milestones", {
    params: internshipId ? { internshipId } : undefined,
  });
  return data;
}

export async function submitMilestone(
  milestoneId: number
): Promise<MilestoneResponse> {
  const { data } = await api.post<MilestoneResponse>(
    `/milestones/${milestoneId}/submit`
  );
  return data;
}

// Projects
export async function getProjectsWorkspace(params?: {
  internshipId?: number;
  status?: string;
}): Promise<ProjectWorkspaceResponse> {
  const { data } = await api.get<ProjectWorkspaceResponse>("/projects", {
    params,
  });
  return data;
}

export async function startProject(
  projectId: number
): Promise<ProjectResponse> {
  const { data } = await api.patch<ProjectResponse>(
    `/projects/${projectId}/start`
  );
  return data;
}

export async function submitProject(
  projectId: number,
  payload: { githubUrl: string; documentationUrl: string; notes?: string }
): Promise<ProjectResponse> {
  const { data } = await api.post<ProjectResponse>(
    `/projects/${projectId}/submit`,
    payload
  );
  return data;
}

// Billing
export async function getBillingStatus(
  internshipId?: number
): Promise<PaymentStatusResponse> {
  const { data } = await api.get<PaymentStatusResponse>("/billing/status", {
    params: internshipId ? { internshipId } : undefined,
  });
  return data;
}

export async function createBillingCheckout(
  internshipId?: number
): Promise<PaymentStatusResponse> {
  const { data } = await api.post<PaymentStatusResponse>(
    "/billing/checkout",
    null,
    { params: internshipId ? { internshipId } : undefined }
  );
  return data;
}

export async function confirmBillingPayment(
  transactionRef: string
): Promise<PaymentStatusResponse> {
  const { data } = await api.post<PaymentStatusResponse>(
    "/billing/confirm",
    null,
    { params: { transactionRef } }
  );
  return data;
}

// Certificates & Verification
export async function getMyCertificate(
  internshipId?: number
): Promise<CertificateResponse> {
  const { data } = await api.get<CertificateResponse>("/certificates/me", {
    params: internshipId ? { internshipId } : undefined,
  });
  return data;
}

export async function issueCertificate(
  internshipId?: number
): Promise<CertificateResponse> {
  const { data } = await api.post<CertificateResponse>(
    "/certificates/issue",
    null,
    { params: internshipId ? { internshipId } : undefined }
  );
  return data;
}

export async function verifyCertificate(
  certificateId: string
): Promise<CertificateVerificationResponse> {
  const { data } = await api.get<CertificateVerificationResponse>(
    `/certificates/verify/${encodeURIComponent(certificateId.trim())}`
  );
  return data;
}

export async function downloadCertificate(
  certificateId: string
): Promise<Blob> {
  const { data } = await api.get<Blob>(
    `/certificates/${encodeURIComponent(certificateId)}/download`,
    { responseType: "blob" }
  );
  return data;
}

// Notifications
export async function getNotifications(): Promise<{
  unreadCount: number;
  notifications: NotificationResponse[];
}> {
  const { data } = await api.get<{
    unreadCount: number;
    notifications: NotificationResponse[];
  }>("/notifications");
  return data;
}

export async function markNotificationRead(
  id: number
): Promise<NotificationResponse> {
  const { data } = await api.patch<NotificationResponse>(
    `/notifications/${id}/read`
  );
  return data;
}

export async function markAllNotificationsRead(): Promise<void> {
  await api.patch("/notifications/read-all");
}

// Billing (Google Pay UPI QR)
export async function getBillingConfig(): Promise<BillingConfigResponse> {
  const { data } = await api.get<BillingConfigResponse>("/billing/config");
  return data;
}

export async function getMyPayments(): Promise<PaymentStatusResponse[]> {
  const { data } = await api.get<PaymentStatusResponse[]>("/billing/my");
  return data;
}

export async function submitUpiPayment(payload: {
  transactionRef: string;
  upiUtr: string;
  payerName?: string;
  note?: string;
}): Promise<PaymentStatusResponse> {
  const { data } = await api.post<PaymentStatusResponse>(
    "/billing/submit-upi",
    payload
  );
  return data;
}

// Offer Letters
export async function getMyOfferLetters(): Promise<OfferLetterResponse[]> {
  const { data } = await api.get<OfferLetterResponse[]>("/offer-letters/me");
  return data;
}

export async function downloadOfferLetter(offerCode: string): Promise<Blob> {
  const { data } = await api.get<Blob>(
    `/offer-letters/${encodeURIComponent(offerCode)}/download`,
    { responseType: "blob" }
  );
  return data;
}

// GitHub Analysis
export async function analyzeGithubRepo(
  internshipId?: number
): Promise<GitHubAnalysisResponse> {
  const { data } = await api.post<GitHubAnalysisResponse>(
    "/certificates/analyze-github",
    null,
    { params: internshipId ? { internshipId } : undefined }
  );
  return data;
}

// Admin APIs
export async function getAdminOverview(): Promise<AdminOverviewResponse> {
  const { data } = await api.get<AdminOverviewResponse>("/admin/overview");
  return data;
}

export async function getAdminUsers(): Promise<UserResponse[]> {
  const { data } = await api.get<UserResponse[]>("/admin/users");
  return data;
}

export async function getAdminInternships(): Promise<InternshipResponse[]> {
  const { data } = await api.get<InternshipResponse[]>("/admin/internships");
  return data;
}

export async function createInternshipAdmin(payload: {
  slug: string;
  title: string;
  category: string;
  description: string;
  difficulty: string;
  duration: string;
  durationDays: number;
  skills: string[];
  price: string;
  icon: string;
  certificationFee: number;
  published: boolean;
}): Promise<InternshipResponse> {
  const { data } = await api.post<InternshipResponse>("/internships", payload);
  return data;
}

export async function updateInternshipAdmin(
  id: number,
  payload: {
    slug: string;
    title: string;
    category: string;
    description: string;
    difficulty: string;
    duration: string;
    durationDays: number;
    skills: string[];
    price: string;
    icon: string;
    certificationFee: number;
    published: boolean;
  }
): Promise<InternshipResponse> {
  const { data } = await api.put<InternshipResponse>(`/internships/${id}`, payload);
  return data;
}

export async function deleteInternshipAdmin(id: number): Promise<void> {
  await api.delete(`/internships/${id}`);
}

export async function getAdminVideos(
  internshipId?: number
): Promise<VideoCourseResponse[]> {
  const { data } = await api.get<VideoCourseResponse[]>("/admin/videos", {
    params: internshipId ? { internshipId } : undefined,
  });
  return data;
}

export async function createVideoAdmin(payload: {
  internshipId: number;
  moduleOrder: number;
  title: string;
  description?: string;
  videoUrl: string;
  thumbnailUrl?: string;
  duration: string;
  published: boolean;
}): Promise<VideoCourseResponse> {
  const { data } = await api.post<VideoCourseResponse>("/admin/videos", payload);
  return data;
}

export async function deleteVideoAdmin(id: number): Promise<void> {
  await api.delete(`/admin/videos/${id}`);
}

export async function getAdminPendingPayments(): Promise<PaymentStatusResponse[]> {
  const { data } = await api.get<PaymentStatusResponse[]>("/billing/admin/pending");
  return data;
}

export async function getAdminAllPayments(): Promise<PaymentStatusResponse[]> {
  const { data } = await api.get<PaymentStatusResponse[]>("/billing/admin/all");
  return data;
}

export async function uploadAdminFile(file: File): Promise<{ filename: string; originalName: string; url: string }> {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api.post<{ filename: string; originalName: string; url: string }>(
    "/admin/uploads",
    form,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return data;
}

export async function getAdminMaterials(internshipId: number): Promise<CurriculumDayResponse[]> {
  const { data } = await api.get<CurriculumDayResponse[]>("/admin/materials", {
    params: { internshipId },
  });
  return data;
}

export async function createMaterialAdmin(
  internshipId: number,
  payload: {
    day: number;
    title: string;
    duration: string;
    topics: string[];
    notes: string[];
    practicalTask: string;
    resources: Array<{ title: string; url: string }>;
  }
): Promise<CurriculumDayResponse> {
  const { data } = await api.post<CurriculumDayResponse>(`/admin/materials/${internshipId}`, payload);
  return data;
}

export async function deleteMaterialAdmin(id: number): Promise<void> {
  await api.delete(`/admin/materials/${id}`);
}

export async function updateMaterialAdmin(
  id: number,
  payload: {
    day: number;
    title: string;
    duration: string;
    topics: string[];
    notes: string[];
    practicalTask: string;
    resources: Array<{ title: string; url: string }>;
  }
): Promise<CurriculumDayResponse> {
  const { data } = await api.put<CurriculumDayResponse>(`/admin/materials/${id}`, payload);
  return data;
}

// Built-in Coding Lab & One-Time GitHub Connection
export interface GithubStatusResponse {
  connected: boolean;
  githubUsername: string;
  hasPushToken: boolean;
  publicRepos: number;
  connectedAt: string;
}

export interface CodeSubmissionItem {
  id: number;
  repoName: string;
  filePath: string;
  language: string;
  commitMessage: string;
  pushStatus: string;
  githubCommitUrl: string;
  createdAt: string;
}

export interface CodingPerformanceResponse {
  githubConnected: boolean;
  githubUsername: string;
  totalCodeSnapshots: number;
  githubPushedCount: number;
  publicRepos: number;
  approvedTasks: number;
  studyStreakDays: number;
  performanceScore: number;
}

export async function connectGithubAccount(payload: {
  githubUsername: string;
  githubToken?: string;
}): Promise<GithubStatusResponse> {
  const { data } = await api.post<GithubStatusResponse>("/coding/github/connect", payload);
  return data;
}

export async function getGithubStatus(): Promise<GithubStatusResponse> {
  const { data } = await api.get<GithubStatusResponse>("/coding/github/status");
  return data;
}

export async function pushCodeToGithub(payload: {
  internshipId?: number;
  repoName: string;
  filePath: string;
  language: string;
  codeContent: string;
  commitMessage?: string;
}): Promise<{ id: number; pushStatus: string; githubCommitUrl: string; message: string }> {
  const { data } = await api.post("/coding/push", payload);
  return data;
}

export async function getCodeSubmissions(): Promise<CodeSubmissionItem[]> {
  const { data } = await api.get<CodeSubmissionItem[]>("/coding/submissions");
  return data;
}

export async function getCodingPerformance(): Promise<CodingPerformanceResponse> {
  const { data } = await api.get<CodingPerformanceResponse>("/coding/performance");
  return data;
}

export async function verifyPaymentAdmin(
  paymentId: number,
  payload: { approve: boolean; reason?: string }
): Promise<{ payment: PaymentStatusResponse; offerCode: string }> {
  const { data } = await api.post<{ payment: PaymentStatusResponse; offerCode: string }>(
    `/billing/admin/${paymentId}/verify`,
    payload
  );
  return data;
}

export async function getPendingReviewsAdmin(): Promise<{
  tasks: Array<{ submissionId: number; studentEmail: string; taskTitle: string; githubUrl: string; submittedAt: string }>;
  milestones: Array<{ progressId: number; studentEmail: string; milestoneTitle: string; submittedAt: string }>;
  projects: Array<{ submissionId: number; studentEmail: string; projectTitle: string; githubUrl: string; documentationUrl: string; submittedAt: string }>;
}> {
  const { data } = await api.get("/reviews/pending");
  return data;
}

export async function reviewSubmissionAdmin(
  type: "tasks" | "milestones" | "projects",
  id: number,
  payload: { decision: string; score?: number; feedback?: string }
): Promise<void> {
  await api.post(`/reviews/${type}/${id}`, payload);
}
