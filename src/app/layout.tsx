import type { Metadata, Viewport } from "next";
import { Barlow_Semi_Condensed, Inter } from "next/font/google";
import { ComingSoonProvider } from "@/components/shared/coming-soon";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const barlow = Barlow_Semi_Condensed({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Laxmi Associates · Progress tracker",
    template: "%s · Laxmi Associates",
  },
  description: "Plan projects and follow work on the shop floor and on site.",
};

export const viewport: Viewport = {
  themeColor: "#17202B",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${barlow.variable} h-full`}>
      <body className="min-h-full">
        <ComingSoonProvider>{children}</ComingSoonProvider>
      </body>
    </html>
  );
}
