"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AUTH_STORAGE_KEY, normalizeEmail, normalizeName } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) router.replace("/dashboard");
  }, [router]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextEmail = normalizeEmail(email);
    const nextName = normalizeName(name);

    if (!nextEmail.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (nextName.length < 2) {
      setError("Enter your name.");
      return;
    }

    window.localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        email: nextEmail,
        name: nextName,
      }),
    );
    router.push("/dashboard");
  };

  return (
    <section className="min-h-screen px-6 py-10">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-center">
        <div className="panel w-full max-w-md p-8 md:p-10">
          <p className="text-xs font-semibold tracking-[0.18em] text-[var(--text-dim)]">CROSSCLAIM</p>
          <h1 className="mt-2 text-3xl font-bold">Sign in</h1>
          <p className="mt-2 text-sm text-[var(--text-dim)]">
            This is a lightweight app login for saved history and Convex persistence.
          </p>

          <form className="mt-6 space-y-3" onSubmit={onSubmit}>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded-xl border border-[var(--line)] bg-black/10 px-3 py-2 text-sm outline-none"
              placeholder="Name"
            />
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-[var(--line)] bg-black/10 px-3 py-2 text-sm outline-none"
              placeholder="Email"
            />
            {error ? <p className="text-sm text-[var(--bad)]">{error}</p> : null}
            <button
              type="submit"
              className="w-full rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-black transition hover:brightness-95"
            >
              Continue
            </button>
          </form>

          <Link href="/" className="mt-4 inline-block text-sm text-[var(--text-dim)] hover:text-[var(--text)]">
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
