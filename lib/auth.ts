import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { demoEnabled, FIRST_PORTFOLIO } from "@/lib/config";
import { createDemoUser } from "@/lib/demo-user";
import { DEMO_MS } from "@/lib/demo-week";
import { checkCode, readEmail } from "@/lib/email-code";
import { wantNews } from "@/lib/newsletter";
import { prisma } from "@/lib/prisma";
import { allowAttempt, clientIp } from "@/lib/rate-limit";
import { isSignedByKey, verifySignIn } from "@/lib/siwe";

/** A week, extended on every visit. Afterwards the wallet has to show it still holds the key. */
const SESSION_SECONDS = 7 * 24 * 60 * 60;

// Session cookies are encrypted with AES-256, which is only as strong as the secret behind it.
const secret = process.env.NEXTAUTH_SECRET;
if (secret && secret.length < 32) {
  throw new Error("NEXTAUTH_SECRET is too short. Make one with: openssl rand -hex 32");
}

/** The host a sign-in message has to name. Falls back to the request on preview deployments. */
/** The site a wallet has to have signed for. */
export function expectedHost(headers: Record<string, unknown> | undefined): string {
  if (process.env.NEXTAUTH_URL) return new URL(process.env.NEXTAUTH_URL).host;
  return String(headers?.["x-forwarded-host"] ?? headers?.host ?? "");
}

export async function findOrCreateUser(address: string) {
  return prisma.user.upsert({
    where: { signInAddress: address },
    update: {},
    create: {
      signInAddress: address,
      // Empty on purpose: reading the wallet they signed in with is theirs to choose.
      portfolios: { create: { name: FIRST_PORTFOLIO } },
    },
  });
}

export async function findOrCreateByEmail(email: string) {
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, portfolios: { create: { name: FIRST_PORTFOLIO } } },
  });
}

const credentials = {
  message: { label: "Message", type: "text" },
  signature: { label: "Signature", type: "text" },
};

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "ethereum",
      name: "Ethereum",
      credentials,
      async authorize(credentials, req) {
        if (!credentials?.message || !credentials?.signature) return null;
        const address = await verifySignIn(
          credentials.message,
          credentials.signature,
          expectedHost(req?.headers)
        );
        if (!address) return null;
        const user = await findOrCreateUser(address);
        return { id: user.id, address, email: user.email, isDemo: false };
      },
    }),
    CredentialsProvider({
      id: "email",
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
        code: { label: "Code", type: "text" },
        news: { label: "News", type: "checkbox" },
      },
      async authorize(credentials, req) {
        const email = readEmail(credentials?.email);
        if (!email || !credentials?.code) return null;
        if (!(await allowAttempt("email-check", clientIp(req?.headers)))) {
          throw new Error("That's a lot of tries. Wait a minute.");
        }
        if (!(await checkCode(email, credentials.code))) return null;
        const { id, signInAddress } = await findOrCreateByEmail(email);
        // Only ever switched on here. Leaving the box empty doesn't take back an earlier yes.
        if (credentials.news === "yes") await wantNews(id, true);
        return { id, address: signInAddress, email, isDemo: false };
      },
    }),
    CredentialsProvider({
      id: "demo",
      name: "Demo",
      credentials,
      async authorize(credentials, req) {
        if (!demoEnabled() || !credentials?.message || !credentials?.signature) return null;
        if (!(await allowAttempt("demo", clientIp(req?.headers)))) {
          throw new Error("That's a lot of demos. Wait a minute and try again.");
        }
        const address = await verifySignIn(
          credentials.message,
          credentials.signature,
          expectedHost(req?.headers),
          isSignedByKey
        );
        if (!address) return null;
        const { id } = await createDemoUser(address);
        return { id, address, email: null, isDemo: true, demoEnds: Date.now() + DEMO_MS };
      },
    }),
  ],
  session: { strategy: "jwt", maxAge: SESSION_SECONDS },
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.address = user.address;
        token.email = user.email;
        token.isDemo = user.isDemo;
        token.demoEnds = user.demoEnds ?? null;
      }
      // Asked for after someone added or removed a way in. Only the database says what is true.
      if (trigger === "update") {
        const known = await prisma.user.findUnique({
          where: { id: token.id },
          select: { signInAddress: true, email: true, isDemo: true },
        });
        // The wallet of a demo is only in its session.
        if (known && !known.isDemo) {
          const { signInAddress: address, email } = known;
          Object.assign(token, { address, email, isDemo: false, demoEnds: null });
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.user = {
        id: token.id,
        address: token.address,
        // Someone who signed in before there were any has none in their session.
        email: token.email ?? null,
        isDemo: token.isDemo,
        demoEnds: token.demoEnds ?? null,
      };
      return session;
    },
  },
  pages: {
    signIn: "/",
    error: "/",
  },
};
