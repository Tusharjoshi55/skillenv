import { BrainCircuit, Code2, Globe, type LucideIcon } from "lucide-react";

export function getInternshipIcon(iconName?: string): LucideIcon {
  switch (iconName) {
    case "Globe":
      return Globe;
    case "BrainCircuit":
      return BrainCircuit;
    default:
      return Code2;
  }
}
