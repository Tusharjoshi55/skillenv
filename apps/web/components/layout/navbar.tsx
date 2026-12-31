"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X, GraduationCap, LogOut } from "lucide-react";
import Button from "@/components/common/button";
import { useAuth } from "@/components/providers/auth-provider";

const links = [
  { label: "Home", href: "/" },
  { label: "Internships", href: "/internship" },
  { label: "Verify", href: "/verify" },
  { label: "How it works", href: "/#how-it-works" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    setOpen(false);
    router.replace("/auth/login");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[#0a0d14]/90 backdrop-blur-xl">
      <div className="container flex h-[72px] items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7c74ff] text-white">
            <GraduationCap size={20} />
          </div>
          <span className="text-lg font-bold tracking-tight text-[#f3f4f8]">
            Skill<span className="text-[#a7a1ff]">Env</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[var(--secondary)] transition hover:text-[#f3f4f8]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              {user?.role === "ADMIN" && (
                <Link href="/admin" className="rounded-lg border border-[#7c74ff]/30 bg-[#7c74ff]/10 px-3 py-1.5 text-xs font-semibold text-[#b8b3ff]">
                  Admin
                </Link>
              )}
              <Button href="/dashboard">Dashboard</Button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[#98a2b3] hover:border-red-500/40 hover:text-red-400"
              >
                <LogOut size={14} />
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="px-3 py-2 text-sm font-semibold text-[#cbd5e1] hover:text-white">
                Sign in
              </Link>
              <Button href="/auth/register">Get started</Button>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="rounded-lg p-2 text-[#cbd5e1] hover:bg-[#161b29] md:hidden"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[var(--border)] bg-[#0d111a] p-5 md:hidden">
          <nav className="flex flex-col gap-4">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="text-sm font-medium text-[#cbd5e1]">
                {link.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <>
                {user?.role === "ADMIN" && (
                  <Link href="/admin" onClick={() => setOpen(false)} className="text-sm font-semibold text-[#a7a1ff]">
                    Admin Dashboard
                  </Link>
                )}
                <Link href="/dashboard" onClick={() => setOpen(false)} className="text-sm font-semibold text-white">
                  Dashboard
                </Link>
                <button type="button" onClick={handleLogout} className="inline-flex items-center gap-2 text-left text-sm font-semibold text-red-400">
                  <LogOut size={15} /> Log out
                </button>
              </>
            ) : (
              <>
                <Link href="/auth/login" onClick={() => setOpen(false)} className="text-sm text-[#cbd5e1]">Sign in</Link>
                <div onClick={() => setOpen(false)}>
                  <Button href="/auth/register">Get started</Button>
                </div>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
