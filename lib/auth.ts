import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { demoEnabled } from "@/lib/config";
import { createDemoUser } from "@/lib/demo-user";
import { prisma } from "@/lib/prisma";
import { verifySignIn } from "@/lib/siwe";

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
      wallets: { create: { address, chainId: 1, isPrimary: true } },
    },
  });
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "ethereum",
      name: "Ethereum",
      credentials: {
        message: { label: "Message", type: "text" },
        signature: { label: "Signature", type: "text" },
      },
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
      credentials: {},
      async authorize() {
        if (!demoEnabled()) return null;
        const user = await createDemoUser();
        return { id: user.id, address: user.address, isDemo: true };
      },
    }),
  ],
  session: { strategy: "jwt" },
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
