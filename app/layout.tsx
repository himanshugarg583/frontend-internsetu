import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Infovance Technology", template: "%s" },
  description: "Infovance Technology — internship platform to explore domains, complete practical tasks and track your progress.",
  applicationName: "Infovance Technology",
  openGraph: { siteName: "Infovance Technology", images: [{ url: "/brand/og-banner.png", width: 2480, height: 800, alt: "Infovance Technology" }] },
  twitter: { card: "summary_large_image", images: ["/brand/og-banner.png"] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-slate-50 text-slate-900">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
