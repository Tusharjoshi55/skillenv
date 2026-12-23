
export interface InternshipDay {
  day: number;
  title: string;
  duration: string;
  topics: string[];
  notes: string[];
  practicalTask: string;
  resources: {
    title: string;
    url: string;
  }[];
}

export const internshipDays: InternshipDay[] = [
  {
    day: 1,
    title: "Introduction to Java",
    duration: "2–3 hours",
    topics: [
      "What is Java?",
      "JDK, JRE and JVM",
      "How Java code executes",
      "First Java program",
    ],
    notes: [
      "Java is a high-level, class-based, object-oriented programming language.",
      "JDK provides the tools required to develop Java applications.",
      "JRE provides the runtime environment to execute Java applications.",
      "JVM executes Java bytecode and provides platform independence.",
    ],
    practicalTask: "Install JDK 21 and write a Java program that prints your name, age and career goal.",
    resources: [
      {
        title: "Java Documentation",
        url: "https://dev.java/learn/",
      },
      {
        title: "Oracle Java Documentation",
        url: "https://docs.oracle.com/en/java/",
      },
    ],
  },
  {
    day: 2,
    title: "Variables and Data Types",
    duration: "2–3 hours",
    topics: [
      "Variables",
      "Primitive data types",
      "Reference data types",
      "Type casting",
      "Constants",
    ],
    notes: [
      "A variable is a named memory location used to store a value.",
      "Java has eight primitive data types: byte, short, int, long, float, double, char and boolean.",
      "Reference variables store references to objects rather than the objects themselves.",
      "Type casting converts a value from one data type to another.",
    ],
    practicalTask: "Create a student profile program using different Java data types.",
    resources: [
      {
        title: "Java Language Basics",
        url: "https://dev.java/learn/language-basics/",
      },
    ],
  },
  {
    day: 3,
    title: "Operators and Control Flow",
    duration: "2–3 hours",
    topics: [
      "Arithmetic operators",
      "Relational operators",
      "Logical operators",
      "if-else",
      "switch",
      "Loops",
    ],
    notes: [
      "Operators perform operations on variables and values.",
      "Conditional statements execute code based on a condition.",
      "Loops repeatedly execute a block of code.",
      "Use break to exit a loop or switch and continue to skip the current loop iteration.",
    ],
    practicalTask: "Create a menu-driven calculator using switch and loops.",
    resources: [
      {
        title: "Java Control Flow",
        url: "https://dev.java/learn/",
      },
    ],
  },
  {
    day: 4,
    title: "Methods in Java",
    duration: "2–3 hours",
    topics: [
      "Method declaration",
      "Parameters and arguments",
      "Return types",
      "Method overloading",
      "Static methods",
    ],
    notes: [
      "A method is a reusable block of code that performs a particular operation.",
      "Parameters are variables declared in a method; arguments are values passed when calling it.",
      "A return type specifies the type of value a method returns.",
      "Method overloading allows multiple methods to have the same name with different parameter lists.",
    ],
    practicalTask: "Create a calculator using separate methods for addition, subtraction, multiplication and division.",
    resources: [
      {
        title: "Java Methods",
        url: "https://dev.java/learn/",
      },
    ],
  },
  {
    day: 5,
    title: "Object-Oriented Programming",
    duration: "3 hours",
    topics: [
      "Classes and objects",
      "Constructors",
      "Encapsulation",
      "Access modifiers",
      "Getters and setters",
    ],
    notes: [
      "A class is a blueprint used to create objects.",
      "An object is an instance of a class.",
      "A constructor initializes an object when it is created.",
      "Encapsulation combines data and methods while controlling access to internal state.",
    ],
    practicalTask: "Build a Student class with private fields, a constructor, getters and setters.",
    resources: [
      {
        title: "Java Object-Oriented Programming",
        url: "https://dev.java/learn/",
      },
    ],
  },
];
