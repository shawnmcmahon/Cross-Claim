"use client";

type UsernameInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  loading?: boolean;
};

export default function UsernameInput({
  value,
  onChange,
  onSubmit,
  loading = false,
}: UsernameInputProps) {
  return (
    <div className="panel p-4 md:p-5">
      <label htmlFor="username" className="text-sm font-semibold text-[var(--text-dim)]">
        Desired username
      </label>
      <div className="mt-2 flex flex-col gap-2 md:flex-row">
        <div className="flex w-full items-center rounded-xl border border-[var(--line)] bg-black/10 px-3">
          <span className="text-[var(--text-dim)]">@</span>
          <input
            id="username"
            className="w-full bg-transparent p-3 text-[var(--text)] outline-none"
            placeholder="yourbrand"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") onSubmit();
            }}
            disabled={loading}
          />
        </div>
        <button
          type="button"
          disabled={loading || value.trim().length < 3}
          onClick={onSubmit}
          className="rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-black transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Finding..." : "Find"}
        </button>
      </div>
    </div>
  );
}
