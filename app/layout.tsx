import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Coding Plan Comparison",
  description: "国内 AI Coding Plan 对比站点的基础工程脚手架。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
