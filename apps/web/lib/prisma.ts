import "server-only";
import {
  DatabaseNotConfiguredError,
  getPrisma as getDatabasePrisma,
} from "@kantara/database/client";
import { ApiError } from "@/lib/api/errors";

export { type Prisma } from "@kantara/database/client";

export function getPrisma() {
  try {
    return getDatabasePrisma();
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      throw new ApiError(
        503,
        "DATABASE_NOT_CONFIGURED",
        "The database is not configured.",
      );
    }
    throw error;
  }
}
