import type { Metadata } from "next";
import { Geist_Mono, Inter } from "next/font/google";

import { AppProviders } from "@/components/providers/AppProviders";
import { resolveDisplayConfig } from "@/config/env";

import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Admin Workspace",
    template: "%s | Admin Workspace",
  },
  description: "General admin interface for internal systems.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const displayConfig = resolveDisplayConfig(process.env);
  const language = displayConfig.locale.split(/[-_]/)[0] || "en";
  return (
    <html
      lang={language}
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <AppProviders displayConfig={displayConfig}>{children}</AppProviders>
      </body>
    </html>
  );
}
