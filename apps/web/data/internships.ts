
export interface Internship {
  id: number;
  title: string;
  category: string;
  description: string;
  difficulty: string;
  duration: string;
  skills: string[];
  price: string;
  icon: string;
}

export const internships: Internship[] = [
  {
    id: 1,
    title: "Java Backend Development",
    category: "Backend Development",
    description:
      "Learn Java, Spring Boot, REST APIs and build a complete backend project.",
    difficulty: "Intermediate",
    duration: "30 Days",
    skills: ["Java", "Spring Boot", "PostgreSQL"],
    price: "Certification fee disclosed separately",
    icon: "Code",
  },
  {
    id: 2,
    title: "Full Stack Web Development",
    category: "Web Development",
    description:
      "Build responsive applications with frontend and backend technologies.",
    difficulty: "Intermediate",
    duration: "45 Days",
    skills: ["React", "Next.js", "Node.js"],
    price: "Certification fee disclosed separately",
    icon: "Globe",
  },
  {
    id: 3,
    title: "Artificial Intelligence",
    category: "AI & Machine Learning",
    description:
      "Explore machine learning, AI applications and practical projects.",
    difficulty: "Advanced",
    duration: "45 Days",
    skills: ["Python", "AI", "Machine Learning"],
    price: "Certification fee disclosed separately",
    icon: "BrainCircuit",
  },
];
