"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Flag,
  FolderGit2,
  Award,
  Settings,
  LogOut,
  GraduationCap,
} from "lucide-react";

import { useAuth } from "@/components/providers/auth-provider";

const navigation = [
  { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { name: "My Internship", href: "/dashboard/internship", icon: BookOpen },
  { name: "Daily Tasks", href: "/dashboard/tasks", icon: ClipboardList },
  { name: "Milestones", href: "/dashboard/milestones", icon: Flag },
  { name: "My Projects", href: "/dashboard/projects", icon: FolderGit2 },
  { name: "Certificate", href: "/dashboard/certificate", icon: Award },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    router.replace("/auth/login");
  }

  return (
    <aside className="flex h-full w-full flex-col border-r border-[#EAECF0] bg-white">
      <Link
        href="/"
        className="flex h-20 items-center gap-3 border-b border-[#EAECF0] px-6"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#635BDB] text-white">
          <GraduationCap size={23} />
        </div>
        <span className="text-xl font-bold text-[#171923]">SkillEnv</span>
      </Link>

      <div className="px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-[#98A2B3]">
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
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-[#F0EFFF] text-[#635BDB]"
                    : "text-[#667085] hover:bg-[#F8F9FC] hover:text-[#171923]"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto border-t border-[#EAECF0] p-4 space-y-1">
        {user && (
          <div className="px-3 py-2 mb-1">
            <p className="truncate text-xs font-semibold text-[#171923]">
              {user.fullName}
            </p>
            <p className="truncate text-[11px] text-[#667085]">{user.email}</p>
          </div>
        )}

        <Link
          href="/dashboard/settings"
          className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
            pathname === "/dashboard/settings"
              ? "bg-[#F0EFFF] text-[#635BDB] font-medium"
              : "text-[#667085] hover:bg-[#F8F9FC]"
          }`}
        >
          <Settings size={19} />
          Settings
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-[#667085] hover:bg-[#F8F9FC]"
        >
          <LogOut size={19} />
          Log out
        </button>
      </div>
    </aside>
  );
}
