export type UserRole = "STUDENT" | "MENTOR" | "ADMIN";

export interface UserResponse {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  bio: string | null;
  githubUsername: string | null;
  linkedinUrl: string | null;
  avatarUrl: string | null;
  authProvider: string;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresInMs: number;
  user: UserResponse;
}

export interface ForgotPasswordResponse {
  message: string;
  resetTokenPreview: string | null;
}

export interface MessageResponse {
  message: string;
}

export interface InternshipResponse {
  id: number;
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

export interface ResourceLink {
  title: string;
  url: string;
}

export interface CurriculumDayResponse {
  id: number;
  internshipId: number;
  day: number;
  title: string;
  duration: string;
  topics: string[];
  notes: string[];
  practicalTask: string;
  resources: ResourceLink[];
}

export interface EnrollmentResponse {
  id: number;
  internshipId: number;
  internshipTitle: string;
  category: string;
  difficulty: string;
  duration: string;
  durationDays: number;
  skills: string[];
  status: "ACTIVE" | "COMPLETED" | "DROPPED";
  startDate: string;
  endDate: string;
  currentDay: number;
  studyStreakDays: number;
  lastActivityDate: string | null;
}

export interface DashboardStatCard {
  title: string;
  value: string;
  description: string;
}

export interface CurrentInternshipSummary {
  enrollmentId: number;
  internshipId: number;
  title: string;
  difficulty: string;
  duration: string;
  skills: string[];
  status: string;
  progressPercent: number;
  currentDay: number;
  totalDays: number;
  completedMilestones: number;
  totalMilestones: number;
}

export interface RecentTaskItem {
  id: number;
  title: string;
  category: string;
  status: string;
  day: string;
}

export interface MilestoneSummaryItem {
  id: number;
  title: string;
  status: string;
}

export interface DashboardResponse {
  studentName: string;
  today: string;
  hasActiveInternship: boolean;
  dashboardStats: DashboardStatCard[];
  currentInternship: CurrentInternshipSummary | null;
  recentTasks: RecentTaskItem[];
  milestones: MilestoneSummaryItem[];
}

export type TaskStatusLabel =
  | "Pending"
  | "In Progress"
  | "Submitted"
  | "Approved"
  | "Rejected";

export interface TaskResponse {
  id: number;
  internshipId: number;
  day: number;
  title: string;
  category: string;
  difficulty: string;
  duration: string;
  status: TaskStatusLabel;
  description: string;
  requirements: string[];
  submissionType: string;
  submissionId: number | null;
  githubUrl: string | null;
  notes: string | null;
  reviewFeedback: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
}

export interface TaskWorkspaceResponse {
  summary: {
    totalTasks: number;
    pending: number;
    inProgress: number;
    submitted: number;
    approved: number;
    rejected: number;
  };
  tasks: TaskResponse[];
}

export type MilestoneStatusLabel =
  | "Completed"
  | "In Progress"
  | "Pending"
  | "Locked"
  | "Under Review"
  | "Rejected";

export interface MilestoneResponse {
  id: number;
  sequenceOrder: number;
  title: string;
  description: string;
  duration: string;
  status: MilestoneStatusLabel;
  progress: number;
  requiredTasks: number;
  completedTasks: number;
  dependencies: string[];
  requirements: string[];
  submissionStatus: string;
  reviewMessage: string;
  progressId: number | null;
  submittedAt: string | null;
  reviewedAt: string | null;
}

export interface MilestoneWorkspaceResponse {
  internshipTitle: string;
  overallProgress: number;
  completedMilestones: number;
  totalMilestones: number;
  completedRequirements: number;
  eligibleForCompletion: boolean;
  milestones: MilestoneResponse[];
}

export type ProjectStatusLabel =
  | "Not Started"
  | "In Progress"
  | "Submitted"
  | "Under Review"
  | "Approved"
  | "Changes Required";

export interface ProjectResponse {
  id: number;
  internshipId: number;
  title: string;
  description: string;
  domain: string;
  difficulty: string;
  duration: string;
  status: ProjectStatusLabel;
  technologies: string[];
  requirements: string[];
  deliverables: string[];
  finalProject: boolean;
  submissionId: number | null;
  githubUrl: string | null;
  documentationUrl: string | null;
  notes: string | null;
  reviewFeedback: string | null;
  aiEvaluationStatus: string;
  aiEvaluationSummary: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
}

export interface ProjectWorkspaceResponse {
  summary: {
    totalProjects: number;
    inProgress: number;
    submitted: number;
    approved: number;
  };
  projects: ProjectResponse[];
}

export interface PaymentStatusResponse {
  paymentId: number | null;
  enrollmentId: number | null;
  internshipId: number | null;
  internshipTitle: string | null;
  userEmail: string;
  userName: string;
  amount: number;
  currency: string;
  status: "paid" | "pending" | "pending_verification" | "rejected" | "not-required" | "failed";
  provider: string;
  transactionRef: string | null;
  upiUtr: string | null;
  payerName: string | null;
  paymentNote: string | null;
  qrPayload: string | null;
  rejectionReason: string | null;
  paidAt: string | null;
  createdAt: string | null;
}

export interface BillingConfigResponse {
  provider: string;
  upiId: string;
  merchantName: string;
  qrImageUrl: string;
  paymentRequired: boolean;
  currency: string;
  defaultFee: number;
}

export interface VideoCourseResponse {
  id: number;
  internshipId: number;
  internshipTitle: string;
  moduleOrder: number;
  title: string;
  description: string | null;
  videoUrl: string;
  thumbnailUrl: string | null;
  duration: string;
  published: boolean;
}

export interface OfferLetterResponse {
  id: number;
  offerCode: string;
  studentName: string;
  internshipName: string;
  domain: string;
  duration: string;
  startDate: string;
  endDate: string;
  issuedAt: string;
}

export interface GitHubAnalysisResponse {
  status: string;
  score: number;
  summary: string;
  githubUrl: string;
}

export interface AdminOverviewResponse {
  totalUsers: number;
  totalInternships: number;
  totalVideos: number;
  totalEnrollments: number;
  pendingPayments: number;
  paidPayments: number;
  offerLettersIssued: number;
  certificatesIssued: number;
}

export type RequirementStatus = "completed" | "pending" | "in-review";

export interface CertificateRequirementItem {
  id: string;
  title: string;
  description: string;
  status: RequirementStatus;
}

export interface CertificateResponse {
  studentName: string;
  internshipName: string;
  domain: string;
  duration: string;
  startDate: string;
  endDate: string;
  certificateId: string | null;
  issued: boolean;
  eligible: boolean;
  progressPercent: number;
  paymentStatus: "paid" | "pending" | "not-required";
  requirements: CertificateRequirementItem[];
}

export interface CertificateVerificationResponse {
  valid: boolean;
  revoked: boolean;
  certificateId: string;
  studentName: string | null;
  internshipName: string | null;
  domain: string | null;
  duration: string | null;
  startDate: string | null;
  endDate: string | null;
  issuedAt: string | null;
  message: string;
}

export interface NotificationResponse {
  id: number;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
}
