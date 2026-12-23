import { api } from "@/lib/api";
import type {
  CertificateResponse,
  CertificateVerificationResponse,
  CurriculumDayResponse,
  DashboardResponse,
  EnrollmentResponse,
  InternshipResponse,
  MilestoneResponse,
  MilestoneWorkspaceResponse,
  NotificationResponse,
  PaymentStatusResponse,
  ProjectResponse,
  ProjectWorkspaceResponse,
  TaskResponse,
  TaskWorkspaceResponse,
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
