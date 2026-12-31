import Link from "next/link";
import { GraduationCap, Globe, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[#0d111a]">
      <div className="container grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7c74ff] text-white">
              <GraduationCap size={18} />
            </div>
            <span className="text-lg font-bold text-[#f3f4f8]">
              Skill<span className="text-[#a7a1ff]">Env</span>
            </span>
          </Link>

          <p className="mt-4 max-w-sm text-sm leading-7 text-[var(--secondary)]">
            Learn practical skills, build portfolio-ready projects, and earn GitHub-verified credentials employers can trust.
          </p>

          <div className="mt-5 flex items-center gap-4 text-[var(--secondary)]">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex items-center gap-1.5 text-xs hover:text-[#f3f4f8]"
            >
              <Globe size={16} />
              GitHub
            </a>
            <Link
              href="/contact"
              aria-label="Contact support"
              className="inline-flex items-center gap-1.5 text-xs hover:text-[#f3f4f8]"
            >
              <Mail size={16} />
              support@skillenv.in
            </Link>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[#f3f4f8]">Explore</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-[var(--secondary)]">
            <Link href="/internship" className="hover:text-[#f3f4f8]">Internships</Link>
            <Link href="/verify" className="hover:text-[#f3f4f8]">Verify certificate</Link>
            <Link href="/#how-it-works" className="hover:text-[#f3f4f8]">How it works</Link>
            <Link href="/#about" className="hover:text-[#f3f4f8]">About us</Link>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-[#f3f4f8]">Support</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-[var(--secondary)]">
            <Link href="/faq" className="hover:text-[#f3f4f8]">FAQ</Link>
            <Link href="/contact" className="hover:text-[#f3f4f8]">Contact</Link>
            <Link href="/privacy" className="hover:text-[#f3f4f8]">Privacy policy</Link>
            <Link href="/terms" className="hover:text-[#f3f4f8]">Terms and conditions</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--border)] py-5">
        <p className="container text-xs text-[var(--secondary)]">
          © 2026 SkillEnv. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
