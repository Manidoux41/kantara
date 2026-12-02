import { defineConfig } from "prisma/config";
import { loadEnvConfig } from "@next/env";
import { databaseUrl } from "./apps/web/lib/database-config";

loadEnvConfig(process.cwd());

export default defineConfig({
  schema: "packages/database/prisma/schema.prisma",
  migrations: { path: "packages/database/prisma/migrations" },
  datasource: { url: databaseUrl(process.env, true) },
});
