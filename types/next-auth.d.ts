import "next-auth";
import "next-auth/jwt";

interface NexusUser {
  id: string;
  /** The wallet that signed in, lower-case. */
  address: string;
  isDemo: boolean;
}

declare module "next-auth" {
  interface Session {
    user: NexusUser;
  }

  interface User extends NexusUser {}
}

declare module "next-auth/jwt" {
  interface JWT extends NexusUser {}
}
