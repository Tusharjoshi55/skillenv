import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0a0d14] px-5 text-center">
      <p className="text-sm font-bold text-[#a7a1ff]">404</p>
      <h1 className="mt-2 text-3xl font-bold text-[#f3f4f8]">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-[#98a2b3]">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link href="/" className="primary-button mt-6">
        <ArrowLeft size={16} />
        Back to home
      </Link>
    </main>
  );
}
