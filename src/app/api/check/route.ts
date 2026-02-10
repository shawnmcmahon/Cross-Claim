import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { checkUsernameAvailability } from "@/lib/checker";
import { getAwsRuntimeConfig } from "@/lib/aws";
import { saveSearchToConvex } from "@/lib/convexHttp";
import type { CheckPayload, PlatformKey } from "@/lib/types";

function isPlatformArray(value: unknown): value is PlatformKey[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as Partial<CheckPayload>;

    if (!body.username || typeof body.username !== "string") {
      return NextResponse.json({ error: "Invalid username." }, { status: 400 });
    }

    if (!isPlatformArray(body.platforms) || body.platforms.length === 0) {
      return NextResponse.json({ error: "Invalid platforms." }, { status: 400 });
    }

    const awsConfig = getAwsRuntimeConfig();
    const requestPayload: CheckPayload = {
      username: body.username,
      platforms: body.platforms,
      forceRefresh: body.forceRefresh === true,
    };

    let result;
    if (awsConfig.apiGatewayEndpoint) {
      const upstream = await fetch(awsConfig.apiGatewayEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestPayload),
      });
      if (!upstream.ok) {
        return NextResponse.json(
          { error: `Lambda check failed with HTTP ${upstream.status}` },
          { status: 502 },
        );
      }
      result = await upstream.json();
    } else {
      result = await checkUsernameAvailability(requestPayload);
    }

    const claims = session.sessionClaims as Record<string, unknown> | undefined;
    const userEmail = typeof claims?.email === "string" ? claims.email : undefined;
    const userName = typeof claims?.name === "string" ? claims.name : undefined;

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
        // Do not fail API checks when persistence is unavailable.
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unexpected server error.",
      },
      { status: 500 },
    );
  }
}
