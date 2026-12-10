import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, handleApiError, ApiError } from "@/lib/require-session";
import { setSessionCookie, createAccessToken } from "@/lib/auth";
import { PLAN_DETAILS } from "@/lib/constants";

/**
 * Lets an existing Customer switch to Professional ("worker") mode and back,
 * on the same account — no new account, no re-verification. A Professional
 * switching away keeps their profile, portfolio and reviews (just goes
 * offline); switching into Professional mode for the first time creates a
 * minimal profile the user then fills in via the existing "My Profile" page.
 * Admin and Affiliate accounts don't use this — they aren't a switchable pair.
 */
export async function POST(request: Request) {
  try {
    const session = await requireUser();
    if (session.role !== "CUSTOMER" && session.role !== "PROFESSIONAL") {
      throw new ApiError("This account type can't switch modes.");
    }

    const body = await request.json().catch(() => null);
    const to = body?.to;
    if (to !== "CUSTOMER" && to !== "PROFESSIONAL") {
      throw new ApiError("Invalid target mode.");
    }
    if (to === session.role) {
      throw new ApiError("You're already in that mode.");
    }

    if (session.role === "PROFESSIONAL") {
      const profile = await prisma.professionalProfile.findUnique({ where: { userId: session.userId } });
      if (profile) {
        const activeBooking = await prisma.booking.findFirst({
          where: { professionalId: profile.id, status: { in: ["CONFIRMED", "IN_PROGRESS"] } },
        });
        if (activeBooking) {
          throw new ApiError("Finish or cancel your active bookings before switching to employer mode.");
        }
        await prisma.professionalProfile.update({ where: { id: profile.id }, data: { isOnline: false } });
      }
    }

    if (session.role === "CUSTOMER") {
      const activeBooking = await prisma.booking.findFirst({
        where: { request: { customerId: session.userId }, status: { in: ["CONFIRMED", "IN_PROGRESS"] } },
      });
      if (activeBooking) {
        throw new ApiError("Finish or cancel your active bookings before switching to worker mode.");
      }
    }

    if (to === "PROFESSIONAL") {
      const existing = await prisma.professionalProfile.findUnique({ where: { userId: session.userId } });
      if (!existing) {
        const user = await prisma.user.findUniqueOrThrow({ where: { id: session.userId } });
        const profile = await prisma.professionalProfile.create({
          data: { userId: session.userId, county: user.county || "Nairobi" },
        });
        await prisma.subscription.create({
          data: {
            professionalId: profile.id,
            plan: "FREE",
            creditsTotal: PLAN_DETAILS.FREE.credits,
            periodEnd: new Date(Date.now() + 30 * 86_400_000),
          },
        });
      }
    }

    await prisma.user.update({ where: { id: session.userId }, data: { role: to } });

    const newPayload = { ...session, role: to as "CUSTOMER" | "PROFESSIONAL" };
    // Web sessions are a cookie — re-issue it so the switch takes effect
    // immediately without logging out. Native (NikoWirra) clients send a
    // Bearer token instead, so we also hand back a fresh short-lived access
    // token for them to store right away, rather than waiting on their
    // normal 15-minute refresh cycle.
    await setSessionCookie(newPayload);
    const accessToken = await createAccessToken(newPayload);

    return NextResponse.json({ role: to, accessToken });
  } catch (error) {
    return handleApiError(error);
  }
}
