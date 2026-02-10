import type { Metadata } from "next";
import Link from "next/link";
import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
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
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className={`${heading.variable} ${body.variable} antialiased`}>
          <main>
            <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4 md:px-8">
              <Link href="/" className="text-sm font-semibold tracking-[0.14em] text-[var(--text-dim)]">
                CROSSCLAIM
              </Link>
              <div className="flex items-center gap-2">
                <SignedOut>
                  <SignInButton mode="modal">
                    <button className="rounded-xl border border-[var(--line)] px-3 py-1.5 text-sm text-[var(--text-dim)]">
                      Sign in
                    </button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <button className="rounded-xl bg-[var(--accent)] px-3 py-1.5 text-sm font-semibold text-black">
                      Sign up
                    </button>
                  </SignUpButton>
                </SignedOut>
                <SignedIn>
                  <UserButton afterSignOutUrl="/login" />
                </SignedIn>
              </div>
            </header>
            {children}
          </main>
        </body>
      </html>
    </ClerkProvider>
  );
}
