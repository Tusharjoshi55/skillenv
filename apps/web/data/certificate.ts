
export type RequirementStatus =
  | "completed"
  | "pending"
  | "in-review";

export interface CertificateRequirement {
  id: string;
  title: string;
  description: string;
  status: RequirementStatus;
}

export interface CertificateData {
  studentName: string;
  internshipName: string;
  domain: string;
  duration: string;
  startDate: string;
  endDate: string;
  certificateId: string | null;
  issued: boolean;
  paymentStatus: "paid" | "pending" | "not-required";
  requirements: CertificateRequirement[];
}

export const certificateData: CertificateData = {
  studentName: "Alex Johnson",
  internshipName: "Java Development Internship",
  domain: "Java Development",
  duration: "8 Weeks",
  startDate: "01 December 2026",
  endDate: "26 January 2027",

  certificateId: null,
  issued: false,
  paymentStatus: "pending",

  requirements: [
    {
      id: "requirement-1",
      title: "Complete daily learning tasks",
      description:
        "Complete all assigned daily learning activities and coding exercises.",
      status: "completed",
    },
    {
      id: "requirement-2",
      title: "Complete all milestones",
      description:
        "Finish all internship milestones and receive approval.",
      status: "in-review",
    },
    {
      id: "requirement-3",
      title: "Submit final project",
      description:
        "Submit your completed project with its GitHub repository.",
      status: "pending",
    },
    {
      id: "requirement-4",
      title: "Submit project documentation",
      description:
        "Provide project overview, setup instructions and technical documentation.",
      status: "pending",
    },
    {
      id: "requirement-5",
      title: "Pass final project evaluation",
      description:
        "Receive approval from the assigned project evaluator.",
      status: "pending",
    },
  ],
};
