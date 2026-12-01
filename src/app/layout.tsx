import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./blog.css";
import "./about-page.css";
import "./products.css";
import SiteChrome from "@/components/admin/SiteChrome";
import { Suspense } from "react";
import { LanguageProvider } from "@/components/providers/LanguageProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Koperasi Nira Kamukten",
  description:
    "Koperasi petani gula kelapa yang berfokus pada pemberdayaan petani dan produksi berkelanjutan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col">
        {/* Suspense membungkus Provider dan seluruh consumer bahasa sekaligus.
            Ini mencegah efek localStorage Provider berjalan sebelum Header
            di dalam SiteChrome menyelesaikan hydration. */}
        <Suspense fallback={null}>
          <LanguageProvider>
            <SiteChrome>
              {children}
            </SiteChrome>
          </LanguageProvider>
        </Suspense>
      </body>
    </html>
  );
}
