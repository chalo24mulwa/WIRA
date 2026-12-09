import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, handleApiError, ApiError } from "@/lib/require-session";
import { getPlatformSettings, planPricing } from "@/lib/platform-settings";
import { normalizePhone } from "@/lib/phone";
import { initiateStkPush } from "@/lib/mpesa";
import type { PlanType } from "@prisma/client";

const MAX_FUNDING_AMOUNT = 500_000;
const PAID_PLANS: PlanType[] = ["STANDARD", "PROFESSIONAL", "BUSINESS"];

/**
 * Initiates a real Daraja STK Push for either a wallet top-up or a
 * subscription upgrade. Only ever starts the push and records a PENDING
 * MpesaTransaction — the wallet/subscription is never touched here. Crediting
 * happens exclusively in /api/mpesa/callback once Safaricom confirms the
 * customer actually paid, so this route can't be used to grant funds for
 * free regardless of what the client claims succeeded.
 */
export async function POST(request: Request) {
  try {
    const session = await requireUser();
    const body = await request.json().catch(() => null);
    const purpose = body?.purpose;
    const phone = normalizePhone(typeof body?.phone === "string" ? body.phone : "");
    if (!phone) {
      throw new ApiError("Enter a valid M-Pesa phone number (07xx xxx xxx or +254…).");
    }

    let amount: number;
    let plan: string | null = null;
    let accountReference: string;
    let transactionDesc: string;

    if (purpose === "WALLET_TOPUP") {
      amount = Number(body?.amount);
      if (!Number.isFinite(amount) || amount <= 0) {
        throw new ApiError("Enter a valid amount to fund.");
      }
      if (amount > MAX_FUNDING_AMOUNT) {
        throw new ApiError(`Maximum top-up is KSh ${MAX_FUNDING_AMOUNT.toLocaleString()}.`);
      }
      amount = Math.round(amount);
      accountReference = "WIRRA Topup";
      transactionDesc = "Wallet funding";
    } else if (purpose === "SUBSCRIPTION") {
      plan = body?.plan;
      if (!plan || !PAID_PLANS.includes(plan as PlanType)) {
        throw new ApiError("Invalid plan selected.");
      }
      const profile = await prisma.professionalProfile.findUnique({ where: { userId: session.userId } });
      if (!profile) throw new ApiError("Professional profile not found.", 404);

      const existing = await prisma.subscription.findUnique({ where: { professionalId: profile.id } });
      if (existing?.plan === plan) {
        throw new ApiError("You are already on this plan.");
      }

      const settings = await getPlatformSettings();
      amount = planPricing(plan as PlanType, settings).effectivePrice;
      accountReference = `WIRRA ${plan}`;
      transactionDesc = "Subscription";
    } else {
      throw new ApiError("Invalid payment purpose.");
    }

    const { merchantRequestId, checkoutRequestId, customerMessage } = await initiateStkPush({
      phone,
      amount,
      accountReference,
      transactionDesc,
    });

    await prisma.mpesaTransaction.create({
      data: {
        userId: session.userId,
        purpose,
        plan,
        amount,
        phone,
        merchantRequestId,
        checkoutRequestId,
      },
    });

    return NextResponse.json({ checkoutRequestId, amount, customerMessage });
  } catch (error) {
    return handleApiError(error);
  }
}
