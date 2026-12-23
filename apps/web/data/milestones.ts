
export type MilestoneStatus =
  | "Completed"
  | "In Progress"
  | "Pending"
  | "Locked"
  | "Under Review"
  | "Rejected";

export interface Milestone {
  id: number;
  title: string;
  description: string;
  duration: string;
  status: MilestoneStatus;
  progress: number;
  requiredTasks: number;
  completedTasks: number;
  dependencies: string[];
  requirements: string[];
  submissionStatus: string;
  reviewMessage: string;
}

export const milestones: Milestone[] = [
  {
    id: 1,
    title: "Java Fundamentals",
    description:
      "Learn Java fundamentals and demonstrate your understanding through practical programming assignments.",
    duration: "Days 1–7",
    status: "Completed",
    progress: 100,
    requiredTasks: 5,
    completedTasks: 5,
    dependencies: [],
    requirements: [
      "Complete Java introduction lessons.",
      "Understand variables and data types.",
      "Complete control flow assignments.",
      "Complete methods and OOP assignments.",
      "Submit all five practical tasks.",
    ],
    submissionStatus: "Approved",
    reviewMessage:
      "All required assignments have been reviewed and approved.",
  },
  {
    id: 2,
    title: "Spring Boot & REST APIs",
    description:
      "Build backend applications using Spring Boot and learn how to design REST APIs.",
    duration: "Days 8–14",
    status: "Completed",
    progress: 100,
    requiredTasks: 5,
    completedTasks: 5,
    dependencies: ["Java Fundamentals"],
    requirements: [
      "Understand Spring Boot architecture.",
      "Create REST controllers.",
      "Implement service and repository layers.",
      "Implement request validation.",
      "Submit a REST API assignment.",
    ],
    submissionStatus: "Approved",
    reviewMessage:
      "Spring Boot assignments successfully reviewed.",
  },
  {
    id: 3,
    title: "Database Integration",
    description:
      "Connect a Spring Boot application to PostgreSQL and implement database operations.",
    duration: "Days 15–21",
    status: "In Progress",
    progress: 60,
    requiredTasks: 5,
    completedTasks: 3,
    dependencies: ["Spring Boot & REST APIs"],
    requirements: [
      "Configure PostgreSQL.",
      "Create entities using JPA.",
      "Implement repository operations.",
      "Create database migrations.",
      "Submit a database integration assignment.",
    ],
    submissionStatus: "Not Submitted",
    reviewMessage: "Complete the remaining requirements before submission.",
  },
  {
    id: 4,
    title: "Final Backend Project",
    description:
      "Build and submit a complete backend application demonstrating the skills learned during the internship.",
    duration: "Days 22–30",
    status: "Locked",
    progress: 0,
    requiredTasks: 4,
    completedTasks: 0,
    dependencies: ["Database Integration"],
    requirements: [
      "Complete all previous milestones.",
      "Build the final backend project.",
      "Push source code to GitHub.",
      "Submit project documentation.",
      "Pass the project review.",
    ],
    submissionStatus: "Not Submitted",
    reviewMessage: "Complete the Database Integration milestone first.",
  },
];
