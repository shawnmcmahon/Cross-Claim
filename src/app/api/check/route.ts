import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { checkUsernameAvailability } from "@/lib/checker";
import { getAwsRuntimeConfig } from "@/lib/aws";
import { saveSearchToConvex } from "@/lib/convexHttp";
import { checkRateLimit } from "@/lib/rateLimit";
import type { CheckPayload, PlatformKey } from "@/lib/types";

const ALLOWED_PLATFORMS: ReadonlySet<string> = new Set<PlatformKey>([
  "youtube", "twitch", "tiktok", "facebook", "linkedin",
  "instagram", "x", "telegram", "steam", "amazon",
]);

const USERNAME_REGEX = /^[a-zA-Z0-9._]{1,40}$/;

function isValidPlatformArray(value: unknown): value is PlatformKey[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= 20 &&
    value.every((item) => typeof item === "string" && ALLOWED_PLATFORMS.has(item))
  );
}

function sanitizeUsername(raw: string): string | null {
  const trimmed = raw.trim().replace(/^@+/, "").slice(0, 40);
  if (trimmed.length < 3) return null;
  if (!USERNAME_REGEX.test(trimmed)) return null;
  return trimmed;
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!checkRateLimit(session.userId)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a moment." },
        { status: 429 },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    if (typeof body !== "object" || body === null) {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const payload = body as Partial<CheckPayload>;

    if (!payload.username || typeof payload.username !== "string") {
      return NextResponse.json({ error: "Username is required." }, { status: 400 });
    }

    const username = sanitizeUsername(payload.username);
    if (!username) {
      return NextResponse.json(
        { error: "Username must be 3-40 alphanumeric characters, dots, or underscores." },
        { status: 400 },
      );
    }

    if (!isValidPlatformArray(payload.platforms)) {
      return NextResponse.json(
        { error: "Provide 1-20 valid platform keys." },
        { status: 400 },
      );
    }

    const awsConfig = getAwsRuntimeConfig();
    const requestPayload: CheckPayload = {
      username,
      platforms: payload.platforms,
      forceRefresh: payload.forceRefresh === true,
    };

    let result;
    if (awsConfig.apiGatewayEndpoint) {
      const upstream = await fetch(awsConfig.apiGatewayEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestPayload),
      });
      if (!upstream.ok) {
        return NextResponse.json(
          { error: "Upstream check service unavailable." },
          { status: 502 },
        );
      }
      result = await upstream.json();
    } else {
      result = await checkUsernameAvailability(requestPayload);
    }

    const clerkUser = await currentUser();
    const userEmail = clerkUser?.primaryEmailAddress?.emailAddress;
    const userName = clerkUser?.firstName
      ? `${clerkUser.firstName}${clerkUser.lastName ? ` ${clerkUser.lastName}` : ""}`
      : undefined;

    if (userEmail) {
      try {
        await saveSearchToConvex({
          email: userEmail,
          name: userName,
          username: result.username,
          platforms: requestPayload.platforms,
          results: result.results,
          suggestions: result.suggestions,
        });
      } catch {
        // Persistence failure must not block the response.
      }
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 },
    );
  }
}
