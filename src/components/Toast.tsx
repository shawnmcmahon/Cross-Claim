"use client";

type ToastProps = {
  message: string | null;
  kind?: "error" | "info";
};

export default function Toast({ message, kind = "info" }: ToastProps) {
  if (!message) return null;

  return (
    <div
      className={`fixed bottom-5 right-5 z-50 rounded-xl border px-4 py-3 text-sm shadow-xl ${
        kind === "error"
          ? "border-[var(--bad)] bg-[color-mix(in_srgb,var(--bad)_20%,black)] text-white"
          : "border-[var(--info)] bg-[color-mix(in_srgb,var(--info)_22%,black)] text-white"
      }`}
      role="status"
      aria-live="polite"
    >
      {message}
    </div>
  );
}
