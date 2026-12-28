import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { announce, tabOf, topicOf } from "@/lib/live";
import { prisma } from "@/lib/prisma";
import { allowAttempt } from "@/lib/rate-limit";
import { logError } from "@/lib/log";

export interface CurrentUser {
  id: string;
  address: string;
  isDemo: boolean;
}

/** More changes than anyone makes in a minute by hand. */
const MAX_CHANGES = 240;

/** An error whose message is meant for the person using the app. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

/** Wrap a route handler: require a session, and turn errors into JSON without leaking details. */
export function withUser<Args extends unknown[]>(
  handler: (user: CurrentUser, ...args: Args) => Promise<Response>
) {
  return async (...args: Args): Promise<Response> => {
    try {
      const session = await getServerSession(authOptions);
      if (!session?.user?.id) throw new ApiError(401, "Sign in first");
      // The session outlives the account when a demo user is cleaned up.
      const { id } = session.user;
      if ((await prisma.user.count({ where: { id } })) === 0) {
        throw new ApiError(401, "Your session has ended. Sign in again.");
      }
      const [request] = args;
      const isChange = request instanceof Request && request.method !== "GET";
      if (isChange && !(await allowAttempt("change", id, { max: MAX_CHANGES }))) {
        throw new ApiError(429, "That's a lot at once. Wait a minute.");
      }
      const response = await handler(session.user, ...args);
      // What someone has is nobody else's business, also not of a cache in between.
      if (!response.headers.has("Cache-Control")) {
        response.headers.set("Cache-Control", "private, no-store");
      }
      if (response.ok && request instanceof Request) {
        const topic = topicOf(request.method, new URL(request.url).pathname);
        if (topic) announce(id, topic, tabOf(request));
      }
      return response;
    } catch (err) {
      // Next throws this while building, to learn that the route can't be prerendered.
      if ((err as { digest?: string })?.digest === "DYNAMIC_SERVER_USAGE") throw err;
      if (err instanceof ApiError) {
        return NextResponse.json({ error: err.message }, { status: err.status });
      }
      logError("[api]", err);
      return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
    }
  };
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new ApiError(400, "Expected a JSON body");
  }
  return body as Record<string, unknown>;
}

export function clampInt(value: string | null, fallback: number, min: number, max: number) {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isNaN(parsed) ? fallback : Math.min(max, Math.max(min, parsed));
}

/** The year in ?year=2026, if there is one. */
export function readYear(params: URLSearchParams): number | null {
  const year = params.get("year") ?? "";
  return /^\d{4}$/.test(year) ? Number(year) : null;
}
