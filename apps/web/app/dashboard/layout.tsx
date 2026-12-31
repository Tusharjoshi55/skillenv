"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";

import Sidebar from "@/components/dashboard/sidebar";
import DashboardGuard from "@/components/dashboard/dashboard-guard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <DashboardGuard>
      <div className="min-h-screen bg-[#0a0d14] lg:flex">
        <div className="hidden w-64 shrink-0 lg:block">
          <div className="fixed bottom-0 left-0 top-0 w-64">
            <Sidebar />
          </div>
        </div>

        <main className="min-w-0 flex-1">
          <div className="flex items-center justify-between border-b border-[#1f2636] bg-[#111520] px-4 py-3 lg:hidden">
            <span className="font-bold text-[#f3f4f8]">
              Skill<span className="text-[#a7a1ff]">Env</span>
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              className="rounded-lg border border-[#1f2636] p-2 text-[#cbd5e1]"
              aria-label="Toggle navigation"
            >
              {drawerOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>

          {drawerOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <div className="w-64 h-full">
                <Sidebar onNavigate={() => setDrawerOpen(false)} />
              </div>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setDrawerOpen(false)}
                className="flex-1 bg-black/60"
              />
            </div>
          )}

          {children}
        </main>
      </div>
    </DashboardGuard>
  );
}
