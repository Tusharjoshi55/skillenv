
export type TaskStatus =
  | "Pending"
  | "In Progress"
  | "Submitted"
  | "Approved"
  | "Rejected";

export interface InternshipTask {
  id: number;
  day: number;
  title: string;
  category: string;
  difficulty: "Easy" | "Medium" | "Hard";
  duration: string;
  status: TaskStatus;
  description: string;
  requirements: string[];
  submissionType: string;
}

export const internshipTasks: InternshipTask[] = [
  {
    id: 1,
    day: 1,
    title: "Create Your First Java Program",
    category: "Java Fundamentals",
    difficulty: "Easy",
    duration: "1 hour",
    status: "Approved",
    description:
      "Create a Java application that displays basic information about a student.",
    requirements: [
      "Install and configure JDK 21.",
      "Create a Java class named StudentProfile.",
      "Display your name, age and career goal.",
      "Compile and execute the program successfully.",
    ],
    submissionType: "GitHub repository URL",
  },
  {
    id: 2,
    day: 2,
    title: "Student Profile Using Data Types",
    category: "Java Fundamentals",
    difficulty: "Easy",
    duration: "1–2 hours",
    status: "In Progress",
    description:
      "Build a student profile program using Java primitive and reference data types.",
    requirements: [
      "Use at least four primitive data types.",
      "Create and initialize variables.",
      "Demonstrate type casting.",
      "Print the student information clearly.",
    ],
    submissionType: "GitHub repository URL",
  },
  {
    id: 3,
    day: 3,
    title: "Build a Menu-Driven Calculator",
    category: "Control Flow",
    difficulty: "Medium",
    duration: "2 hours",
    status: "Pending",
    description:
      "Create a calculator that allows users to select arithmetic operations using a menu.",
    requirements: [
      "Use a switch statement.",
      "Support addition, subtraction, multiplication and division.",
      "Use a loop to allow multiple calculations.",
      "Handle division by zero.",
    ],
    submissionType: "GitHub repository URL",
  },
  {
    id: 4,
    day: 4,
    title: "Calculator Using Methods",
    category: "Methods",
    difficulty: "Medium",
    duration: "2 hours",
    status: "Pending",
    description:
      "Refactor the calculator into reusable methods.",
    requirements: [
      "Create separate methods for arithmetic operations.",
      "Use parameters and return values.",
      "Demonstrate method overloading.",
      "Keep the main method clean.",
    ],
    submissionType: "GitHub repository URL",
  },
  {
    id: 5,
    day: 5,
    title: "Student Management Class",
    category: "Object-Oriented Programming",
    difficulty: "Hard",
    duration: "3 hours",
    status: "Pending",
    description:
      "Create a Student class that demonstrates object-oriented programming fundamentals.",
    requirements: [
      "Create private fields.",
      "Add a constructor.",
      "Implement getters and setters.",
      "Create multiple Student objects.",
      "Validate student information.",
    ],
    submissionType: "GitHub repository URL",
  },
];
