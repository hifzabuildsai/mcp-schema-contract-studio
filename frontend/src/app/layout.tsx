import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MCP Schema Studio",
  description: "Schema contracts, silent failures, and real verification for MCP tools.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-[var(--bg)] text-[var(--fg)] antialiased">{children}</body>
    </html>
  );
}
