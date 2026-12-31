import type { Metadata, Viewport } from "next";
import { Doto, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// Doto draws the name; Geist is everything else; Geist Mono is the 0s and 1s of the hands.
const doto = Doto({ variable: "--font-doto", subsets: ["latin"] });
const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Mohammad Ishaque | Forward Deployed Engineer",
  description: "Forward Deployed Engineer. I turn ideas into production AI products and solutions.",
};

export const viewport: Viewport = {
  themeColor: "#faf7f1",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${doto.variable} ${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks that scripts run, so entrance animations can start hidden without hiding content from no-JS visitors. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
