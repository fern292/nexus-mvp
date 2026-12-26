import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { demoEnabled, FIRST_PORTFOLIO } from "@/lib/config";
import { createDemoUser } from "@/lib/demo-user";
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
function expectedHost(headers: Record<string, unknown> | undefined): string {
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
        return { id: user.id, address, isDemo: false };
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
        return { id, address, isDemo: true };
      },
    }),
  ],
  session: { strategy: "jwt", maxAge: SESSION_SECONDS },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.address = user.address;
        token.isDemo = user.isDemo;
      }
      return token;
    },
    async session({ session, token }) {
      session.user = { id: token.id, address: token.address, isDemo: token.isDemo };
      return session;
    },
  },
  pages: {
    signIn: "/",
    error: "/",
  },
};
