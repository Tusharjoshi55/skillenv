import Sidebar from "@/components/dashboard/sidebar";
import DashboardGuard from "@/components/dashboard/dashboard-guard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardGuard>
      <div className="min-h-screen bg-[#F8F9FC] lg:flex">
        <div className="hidden w-64 shrink-0 lg:block">
          <div className="fixed bottom-0 left-0 top-0 w-64">
            <Sidebar />
          </div>
        </div>

        <main className="min-w-0 flex-1">
          <div className="border-b border-[#EAECF0] bg-white px-5 py-4 lg:hidden">
            <div className="flex items-center gap-2 font-bold text-[#171923]">
              SkillEnv
            </div>
            <div className="mt-3">
              <Sidebar />
            </div>
          </div>

          {children}
        </main>
      </div>
    </DashboardGuard>
  );
}
