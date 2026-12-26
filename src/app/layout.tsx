import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { ComingSoonProvider } from "@/components/shared/coming-soon";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Laxmi Associates · Approvals tracker",
    template: "%s · Laxmi Associates",
  },
  description: "Track municipal approvals, documents, fees, site visits and staff work.",
};

export const viewport: Viewport = {
  themeColor: "#1C2A3A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full`}>
      <body className="min-h-full">
        <ComingSoonProvider>{children}</ComingSoonProvider>
      </body>
    </html>
  );
}
