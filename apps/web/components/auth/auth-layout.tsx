
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import type { ReactNode } from "react";

interface AuthLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
}

export default function AuthLayout({
  title,
  description,
  children,
}: AuthLayoutProps) {
  return (
    <main className="min-h-screen bg-[#F8F9FC] flex flex-col">
      <header className="border-b border-[#EAECF0] bg-white">
        <div className="max-w-6xl mx-auto px-5 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xl font-bold text-[#635BDB]"
          >
            <GraduationCap size={26} />
            skillenv.in
          </Link>
        </div>
      </header>

      <section className="flex-1 flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white border border-[#EAECF0] rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="text-center mb-7">
              <h1 className="text-2xl font-bold text-[#171923]">
                {title}
              </h1>

              <p className="text-sm text-[#667085] mt-2">
                {description}
              </p>
            </div>

            {children}
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            © 2026 skillenv.in. Learn. Build. Prove.
          </p>
        </div>
      </section>
    </main>
  );
}
