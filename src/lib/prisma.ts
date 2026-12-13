import { cache } from "react";
import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";
import { getCloudflareContext } from "@opennextjs/cloudflare";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createLocalPrisma(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }
  return globalForPrisma.prisma;
}

/**
 * Returns a per-request PrismaClient bound to Cloudflare D1 when running in
 * Cloudflare Workers, or falls back to the local SQLite PrismaClient in Node.js.
 */
export const getDb = cache((): PrismaClient => {
  try {
    const { env } = getCloudflareContext();
    const d1 = (env as unknown as { DB?: ConstructorParameters<typeof PrismaD1>[0] })?.DB;
    if (d1) {
      const adapter = new PrismaD1(d1);
      return new PrismaClient({ adapter });
    }
  } catch {
    // Outside Cloudflare request context (e.g. local next dev or seed script)
  }
  return createLocalPrisma();
});

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getDb();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
