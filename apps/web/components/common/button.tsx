
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface ButtonProps {
  children: React.ReactNode;
  href: string;
  variant?: "primary" | "secondary";
  showArrow?: boolean;
}

export default function Button({
  children,
  href,
  variant = "primary",
  showArrow = false,
}: ButtonProps) {
  return (
    <Link
      href={href}
      className={
        variant === "primary"
          ? "primary-button"
          : "secondary-button"
      }
    >
      {children}
      {showArrow && <ArrowRight size={17} />}
    </Link>
  );
}
