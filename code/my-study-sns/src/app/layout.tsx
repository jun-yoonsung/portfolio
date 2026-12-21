import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext"; // AuthProvider를 import 합니다.

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "공부 커뮤니티 SNS",
  description: "캡스톤 디자인 프로젝트",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      {/* AuthProvider로 body 전체를 감싸줍니다. */}
      <AuthProvider>
        <body className={inter.className}>{children}</body>
      </AuthProvider>
    </html>
  );
}