import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from "aws-lambda";
import { runPlatformCheck } from "./checkers";
import { generateCandidateSuggestions } from "../../src/lib/suggestions";
import type { PlatformKey } from "../../src/lib/types";

type CheckRequest = {
  username: string;
  platforms: PlatformKey[];
};

async function validateSuggestion(candidate: string, platforms: PlatformKey[]) {
  const checks = await Promise.all(platforms.map((platform) => runPlatformCheck(platform, candidate)));
  return checks.every((result) => result.status === "available");
}

export async function handler(
  event: APIGatewayProxyEventV2,
): Promise<APIGatewayProxyStructuredResultV2> {
  try {
    const payload = JSON.parse(event.body ?? "{}") as Partial<CheckRequest>;

    if (!payload.username || !Array.isArray(payload.platforms) || payload.platforms.length === 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Invalid payload." }),
      };
    }

    const username = payload.username.trim();
    const platforms = payload.platforms as PlatformKey[];

    const results = await Promise.all(platforms.map((platform) => runPlatformCheck(platform, username)));
    const hasUnavailable = results.some((result) => result.status !== "available");

    const suggestions: string[] = [];
    if (hasUnavailable) {
      for (const candidate of generateCandidateSuggestions(username)) {
        if (await validateSuggestion(candidate, platforms)) {
          suggestions.push(candidate);
        }
        if (suggestions.length === 3) break;
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        username,
        checkedAt: Date.now(),
        results,
        suggestions,
      }),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown Lambda error",
      }),
    };
  }
}
