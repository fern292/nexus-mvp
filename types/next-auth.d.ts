import "next-auth";
import "next-auth/jwt";

interface FolioheronUser {
  id: string;
  /** The wallet that signed in, lower-case. */
  address: string;
  isDemo: boolean;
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
