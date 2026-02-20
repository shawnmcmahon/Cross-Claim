import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

function getConvexUrl(): string | null {
  const value = process.env.NEXT_PUBLIC_CONVEX_URL?.trim();
  if (!value) return null;
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

type ConvexResponse<T> =
  | { status: "success"; value: T }
  | { status: "error"; errorMessage?: string };

async function queryConvex<T>(path: string, args: Record<string, unknown>): Promise<T | null> {
  const base = getConvexUrl();
  if (!base) return null;

  const res = await fetch(`${base}/api/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path, args }),
    cache: "no-store",
  });

  if (!res.ok) return null;
  const payload = (await res.json()) as ConvexResponse<T>;
  return payload.status === "success" ? payload.value : null;
}

type ConvexUser = { _id: string; email: string; name?: string };
type ConvexSearch = {
  _id: string;
  username: string;
  platforms: string[];
  results: {
    platform: string;
    available: boolean;
    status: string;
    url: string;
  }[];
  suggestions?: string[];
  createdAt: number;
};

export async function GET() {
  try {
    const clerkUser = await currentUser();
    if (!clerkUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const email = clerkUser.primaryEmailAddress?.emailAddress;
    if (!email) {
      return NextResponse.json([], { status: 200 });
    }

    const user = await queryConvex<ConvexUser>("users:getByEmail", { email });
    if (!user) {
      return NextResponse.json([], { status: 200 });
    }

    const searches = await queryConvex<ConvexSearch[]>("searches:getRecentByUser", {
      userId: user._id,
      limit: 12,
    });

    if (!searches) {
      return NextResponse.json([], { status: 200 });
    }

    const items = searches.map((s) => ({
      id: `${s.username}-${s.createdAt}`,
      username: s.username,
      platforms: s.platforms,
      results: s.results.map((r) => ({
        ...r,
        checkedAt: s.createdAt,
      })),
      suggestions: s.suggestions ?? [],
      checkedAt: s.createdAt,
    }));

    return NextResponse.json(items);
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}
