import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { databaseUrl } from "./config";

export { PrismaClient };
export type { Prisma } from "../generated/prisma/client";

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("The database is not configured.");
    this.name = "DatabaseNotConfiguredError";
  }
}

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

export function getPrisma(): PrismaClient {
  if (globalForPrisma.prisma) return globalForPrisma.prisma;

  const connectionString = databaseUrl();
  if (!connectionString) throw new DatabaseNotConfiguredError();

  const adapter = new PrismaPg(
    {
      connectionString,
      max: 5,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
    },
    { schema: process.env.AGENCY_DB_SCHEMA ?? "public" },
  );

  globalForPrisma.prisma = new PrismaClient({ adapter });
  return globalForPrisma.prisma;
}
