import type { Metadata } from "next";
import { AppProvider } from "@/components/AppContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "CodePath — Semester-1 Coding Mastery (1T26B1)",
  description:
    "Interactive full-stack learning companion for B.Tech 1st-year beginners mastering Java, Python, Problem Solving, and Frontend Development.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
