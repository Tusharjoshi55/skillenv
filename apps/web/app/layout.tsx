import type { Metadata } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers/auth-provider";

export const metadata: Metadata = {
  title: {
    default: "skillenv | Learn. Build. Prove.",
    template: "%s | skillenv.in",
  },
  description:
    "Learn practical skills, complete real-world projects, and prove your abilities with skillenv.in.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
