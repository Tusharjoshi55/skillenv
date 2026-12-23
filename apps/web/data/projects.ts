
export type ProjectStatus =
  | "Not Started"
  | "In Progress"
  | "Submitted"
  | "Under Review"
  | "Approved"
  | "Changes Required";

export interface StudentProject {
  id: number;
  title: string;
  description: string;
  domain: string;
  difficulty: string;
  duration: string;
  status: ProjectStatus;
  technologies: string[];
  requirements: string[];
  deliverables: string[];
}

export const studentProjects: StudentProject[] = [
  {
    id: 1,
    title: "Student Management System",
    description:
      "Build a backend application to manage student records, courses, enrollments, and student information through REST APIs.",
    domain: "Java Backend Development",
    difficulty: "Intermediate",
    duration: "7 days",
    status: "In Progress",
    technologies: ["Java 21", "Spring Boot", "PostgreSQL", "REST API"],
    requirements: [
      "Create student CRUD operations.",
      "Create course management APIs.",
      "Implement validation and exception handling.",
      "Connect the application with PostgreSQL.",
      "Test APIs using Postman."
    ],
    deliverables: [
      "Complete source code on GitHub.",
      "README with project setup instructions.",
      "API documentation.",
      "Database schema or ER diagram."
    ]
  },
  {
    id: 2,
    title: "Task Management API",
    description:
      "Develop a REST API that allows users to create, update, assign, and track their daily tasks.",
    domain: "Java Backend Development",
    difficulty: "Intermediate",
    duration: "5 days",
    status: "Not Started",
    technologies: ["Java", "Spring Boot", "Spring Data JPA", "PostgreSQL"],
    requirements: [
      "Create task CRUD APIs.",
      "Implement task status management.",
      "Add request validation.",
      "Implement pagination and sorting."
    ],
    deliverables: [
      "GitHub repository.",
      "README documentation.",
      "Postman collection."
    ]
  }
];
