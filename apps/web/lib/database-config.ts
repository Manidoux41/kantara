import { databaseUrl } from "@kantara/database/config";

export { databaseUrl };

export function agencyEnabled() {
  return process.env.AGENCY_MODE === "production";
}
