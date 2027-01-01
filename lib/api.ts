import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { ApiError } from "@/lib/api-error";
import { authOptions } from "@/lib/auth";
import { announce, tabOf, topicOf } from "@/lib/live";
import { prisma } from "@/lib/prisma";
import { allowAttempt, clientIp } from "@/lib/rate-limit";
import { logError } from "@/lib/log";

export { ApiError };

export interface CurrentUser {
  id: string;
  /** The wallet they sign in with. Someone who signs in by email may not have one. */
  address: string | null;
  isDemo: boolean;
}

/** More changes than anyone makes in a minute by hand. */
const MAX_CHANGES = 240;
/** Opening coin after coin takes about five requests each. */
const MAX_LOOKS = 300;

/** Whoever is signed in, whose account still has to be there. */
async function findUser(): Promise<{ user: CurrentUser | null; isGone: boolean }> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return { user: null, isGone: false };
  // The session outlives the account when a demo user is cleaned up.
  const known = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { signInAddress: true, isDemo: true },
  });
  if (!known) return { user: null, isGone: true };
  const { id } = session.user;
  // A demo can have become an account of its own, in another tab.
  const isDemo = session.user.isDemo && known.isDemo;
  // The wallet of a demo is only in its session. Anyone else can add or remove one meanwhile.
  const address = isDemo ? session.user.address : known.signInAddress;
  return { user: { id, isDemo, address }, isGone: false };
}

/** Turn errors into JSON, without leaking details. */
export async function answering(run: () => Promise<Response>): Promise<Response> {
  try {
    const response = await run();
    // What someone has is nobody else's business, also not of a cache in between.
    if (!response.headers.has("Cache-Control")) {
      response.headers.set("Cache-Control", "private, no-store");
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
}

/** Wrap a route handler that needs someone who is signed in. */
export function withUser<Args extends unknown[]>(
  handler: (user: CurrentUser, ...args: Args) => Promise<Response>
) {
  return (...args: Args): Promise<Response> =>
    answering(async () => {
      const { user, isGone } = await findUser();
      if (isGone) throw new ApiError(401, "Your session has ended. Sign in again.");
      if (!user) throw new ApiError(401, "Sign in first");
      const { id } = user;
      const [request] = args;
      const isChange = request instanceof Request && request.method !== "GET";
      if (isChange && !(await allowAttempt("change", id, { max: MAX_CHANGES }))) {
        throw new ApiError(429, "That's a lot at once. Wait a minute.");
      }
      const response = await handler(user, ...args);
      if (response.ok && request instanceof Request) {
        const topic = topicOf(request.method, new URL(request.url).pathname);
        if (topic) announce(id, topic, tabOf(request));
      }
      return response;
    });
}

/**
 * Wrap a route handler that anyone may ask, signed in or not. It is told who, or null. Someone who
 * isn't signed in can only ask so often, as much of this is looked up at other services.
 */
export function withVisitor<Args extends [Request, ...unknown[]]>(
  handler: (userId: string | null, ...args: Args) => Promise<Response>
) {
  return (...args: Args): Promise<Response> =>
    answering(async () => {
      const { user } = await findUser();
      const ip = clientIp({ "x-forwarded-for": args[0].headers.get("x-forwarded-for") });
      if (!user && !(await allowAttempt("look", ip, { max: MAX_LOOKS }))) {
        throw new ApiError(429, "That's a lot at once. Wait a minute.");
      }
      return handler(user?.id ?? null, ...args);
    });
}

/** The same for everyone, so a host with a cache in front, such as Vercel, can answer by itself. */
export const FOR_EVERYONE = {
  headers: { "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300" },
};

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
