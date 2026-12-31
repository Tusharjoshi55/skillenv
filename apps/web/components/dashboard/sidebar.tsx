"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  ClipboardList,
  Code2,
  FileBadge,
  Flag,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldAlert,
} from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";

const navigation = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "My Internship", href: "/dashboard/internship", icon: BookOpen },
  { name: "Code Lab", href: "/dashboard/code", icon: Code2 },
  { name: "Daily Tasks", href: "/dashboard/tasks", icon: ClipboardList },
  { name: "Milestones", href: "/dashboard/milestones", icon: Flag },
  { name: "My Projects", href: "/dashboard/projects", icon: FolderGit2 },
  { name: "Offer Letter", href: "/dashboard/offer-letter", icon: FileBadge },
  { name: "Certificate", href: "/dashboard/certificate", icon: Award },
];

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    onNavigate?.();
    router.replace("/auth/login");
  }

  return (
    <aside className="flex h-full w-full flex-col border-r border-[#1f2636] bg-[#111520]">
      <Link
        href="/"
        onClick={onNavigate}
        className="flex h-[72px] items-center gap-2.5 border-b border-[#1f2636] px-5"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7c74ff] text-white">
          <GraduationCap size={20} />
        </div>
        <span className="text-lg font-bold text-[#f3f4f8]">
          Skill<span className="text-[#a7a1ff]">Env</span>
        </span>
      </Link>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
          Workspace
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-[#7c74ff]/15 text-[#b8b3ff]"
                    : "text-[#98a2b3] hover:bg-[#161b29] hover:text-[#f3f4f8]"
                }`}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#1f2636] p-3 space-y-1">
        {user && (
          <div className="px-3 py-2 mb-1 rounded-lg bg-[#0d111a]">
            <p className="truncate text-xs font-semibold text-[#f3f4f8]">{user.fullName}</p>
            <p className="truncate text-[11px] text-[#98a2b3]">{user.email}</p>
          </div>
        )}

        {user?.role === "ADMIN" && (
          <Link
            href="/admin"
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              pathname === "/admin"
                ? "bg-[#7c74ff]/15 text-[#b8b3ff]"
                : "text-[#a7a1ff] hover:bg-[#7c74ff]/10"
            }`}
          >
            <ShieldAlert size={18} />
            Admin Dashboard
          </Link>
        )}

        <Link
          href="/dashboard/settings"
          onClick={onNavigate}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
            pathname === "/dashboard/settings"
              ? "bg-[#7c74ff]/15 text-[#b8b3ff] font-medium"
              : "text-[#98a2b3] hover:bg-[#161b29] hover:text-[#f3f4f8]"
          }`}
        >
          <Settings size={18} />
          Settings
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10"
        >
          <LogOut size={18} />
          Log out
        </button>
      </div>
    </aside>
  );
}
