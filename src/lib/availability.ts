import type { AvailabilityType } from "@prisma/client";

const VALID: ReadonlySet<string> = new Set(["CASUAL", "HOURLY", "DAILY", "PER_JOB", "CONTRACT"]);

export function parseAvailabilityType(value: string | undefined | null): AvailabilityType | undefined {
  if (!value || !VALID.has(value)) return undefined;
  return value as AvailabilityType;
}
