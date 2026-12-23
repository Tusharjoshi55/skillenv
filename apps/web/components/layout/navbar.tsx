"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, GraduationCap } from "lucide-react";
import Button from "@/components/common/button";
import { useAuth } from "@/components/providers/auth-provider";

const links = [
  { label: "Home", href: "/" },
  { label: "Internships", href: "/internship" },
  { label: "Verify", href: "/verify" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "About", href: "/#about" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-white/95 backdrop-blur">
      <div className="container flex h-[76px] items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary)] text-white">
            <GraduationCap size={23} />
          </div>

          <span className="text-xl font-bold tracking-tight">
            Skill<span className="text-[var(--primary)]">Env</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[var(--secondary)] transition hover:text-[var(--primary)]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <span className="text-xs text-[var(--secondary)]">
                {user?.fullName}
              </span>
              <Button href="/dashboard">Dashboard</Button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="px-3 py-2 text-sm font-semibold">
                Login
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
          className="rounded-lg p-2 hover:bg-gray-100 md:hidden"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[var(--border)] bg-white p-5 md:hidden">
          <nav className="flex flex-col gap-5">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-sm font-medium"
              >
                {link.label}
              </Link>
            ))}

            {isAuthenticated ? (
              <div onClick={() => setOpen(false)}>
                <Button href="/dashboard">Dashboard</Button>
              </div>
            ) : (
              <>
                <Link href="/auth/login" onClick={() => setOpen(false)}>
                  Login
                </Link>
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
