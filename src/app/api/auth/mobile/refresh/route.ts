import { NextResponse } from "next/server";
import { rotateRefreshToken } from "@/lib/mobile-auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const refreshToken = body?.refreshToken;
  if (typeof refreshToken !== "string" || !refreshToken) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const tokens = await rotateRefreshToken(refreshToken);
  if (!tokens) {
    return NextResponse.json({ error: "Session expired. Please log in again." }, { status: 401 });
  }

  return NextResponse.json(tokens);
}
