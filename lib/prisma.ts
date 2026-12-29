import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { checkDatabaseUrl } from "@/lib/database-url";
import { lockArgs, unlockResult } from "@/lib/lock";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/** Public data that is the same for everyone, and large. */
const OPEN_MODELS = new Set(["MarketData"]);

/** Everything that is written gets locked, and everything that is read is opened. See lib/lock.ts. */
const withLocks = (client: PrismaClient) =>
  client.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, args, query }) {
          if (OPEN_MODELS.has(model)) return query(args);
          return unlockResult(await query(lockArgs(args) as typeof args));
        },
      },
    },
  }) as unknown as PrismaClient;

function getPrismaClient() {
  if (!globalForPrisma.prisma) {
    // The live site has a login that can only read and write rows. See README.
    const connectionString = process.env.APP_DATABASE_URL || process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set");
    }
    globalForPrisma.prisma = withLocks(
      new PrismaClient({
        adapter: new PrismaPg({ connectionString: checkDatabaseUrl(connectionString) }),
      })
    );
  }
  return globalForPrisma.prisma;
}

// Lazy proxy that only initializes on first use, so builds don't need a database
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrismaClient();
    return Reflect.get(client, prop);
  },
});
