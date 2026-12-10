import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) {
    // 401 (not a graceful 200) deliberately: this route has no other
    // caller, and the mobile app's HTTP client already treats any 401 as
    // "silently refresh the access token and retry" — returning 200 here
    // would skip that refresh and log an otherwise-still-valid session out.
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user: session });
}
