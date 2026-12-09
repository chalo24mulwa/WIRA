import { NextResponse } from "next/server";
import { getFullLocationTree } from "@/lib/directory";

/**
 * Public read-only endpoint mirroring the website's locations directory
 * (County -> Constituency -> Town), for native clients that can't run the
 * Server Components that fetch this via Prisma directly.
 */
export async function GET() {
  const counties = await getFullLocationTree();
  return NextResponse.json({ counties });
}
