
import Link from "next/link";
import { GraduationCap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-white">
      <div className="container grid gap-10 py-14 md:grid-cols-4">

        <div className="md:col-span-2">
          <Link href="/" className="flex items-center gap-2">
            <GraduationCap className="text-[var(--primary)]" size={27} />
            <span className="text-xl font-bold">
              SkillEnv
            </span>
          </Link>

          <p className="mt-4 max-w-sm text-sm leading-7 text-[var(--secondary)]">
            Learn practical skills, complete real-world projects
            and build verifiable proof of your work.
          </p>

          <div className="mt-5 flex gap-4">
            <a href="https://github.com" aria-label="GitHub">
              <GraduationCap size={20} />
            </a>
            <a href="https://linkedin.com" aria-label="LinkedIn">
              <GraduationCap size={20} />
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-semibold">Explore</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-[var(--secondary)]">
            <Link href="/internship">Internships</Link>
            <Link href="/verify">Verify certificate</Link>
            <Link href="/#how-it-works">How it works</Link>
            <Link href="/#about">About us</Link>
          </div>
        </div>

        <div>
          <h3 className="font-semibold">Support</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-[var(--secondary)]">
            <Link href="/faq">FAQ</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/terms">Terms and conditions</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--border)] py-5">
        <p className="container text-sm text-[var(--secondary)]">
          © {new Date().getFullYear()} SkillEnv. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
