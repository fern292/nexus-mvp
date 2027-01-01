import "next-auth";
import "next-auth/jwt";

interface FolioheronUser {
  id: string;
  /** The wallet of the account, lower-case. It can have an email address instead, or both. */
  address: string | null;
  email: string | null;
  isDemo: boolean;
  /** When a demo is deleted, in milliseconds. Empty for any other account. */
  demoEnds?: number | null;
}

declare module "next-auth" {
  interface Session {
    user: FolioheronUser;
  }

  interface User extends FolioheronUser {}
}

declare module "next-auth/jwt" {
  interface JWT extends FolioheronUser {}
}
