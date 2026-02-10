import type { Metadata } from "next";
import { Space_Grotesk, Work_Sans } from "next/font/google";
import "./globals.css";

const heading = Space_Grotesk({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const body = Work_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CrossClaim | Username Availability Checker",
  description:
    "Check username availability across social and streaming platforms in one search.",
  keywords: [
    "username checker",
    "social media",
    "availability",
    "streaming",
    "cross-platform",
  ],
  authors: [{ name: "CrossClaim" }],
  openGraph: {
    title: "CrossClaim",
    description:
      "Find a username that is free across the platforms that matter.",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${heading.variable} ${body.variable} antialiased`}>
        <main>{children}</main>
      </body>
    </html>
  );
}
