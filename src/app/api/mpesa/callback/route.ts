import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseStkCallback } from "@/lib/mpesa";
import { fundWallet, debitWalletInTx } from "@/lib/wallet";
import { applyPlanChange } from "@/lib/subscription-checkout";
import { getSubscriptionSummary } from "@/lib/credits";
import { notify } from "@/lib/notify";
import type { PlanType } from "@prisma/client";

/**
 * Safaricom calls this directly (no session, no auth header) once the
 * customer has accepted/declined/timed out on their phone. This is the ONLY
 * place that ever credits a wallet or applies a subscription plan for a real
 * M-Pesa payment — /api/mpesa/stk-push just starts the push.
 *
 * Always responds 200 with ResultCode 0 so Safaricom doesn't retry delivery,
 * even when the underlying payment itself failed (that's a business outcome,
 * not a delivery failure) or we've already processed this checkoutRequestId.
 */
export async function POST(request: Request) {
  const ack = NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });

  try {
    const body = await request.json().catch(() => null);
    const parsed = parseStkCallback(body);
    if (!parsed) return ack;

    const record = await prisma.mpesaTransaction.findUnique({
      where: { checkoutRequestId: parsed.checkoutRequestId },
    });
    if (!record || record.status !== "PENDING") return ack; // unknown or already processed

    if (parsed.resultCode !== 0) {
      await prisma.mpesaTransaction.update({
        where: { id: record.id },
        data: { status: "FAILED", resultCode: parsed.resultCode, resultDesc: parsed.resultDesc },
      });
      return ack;
    }

    await prisma.mpesaTransaction.update({
      where: { id: record.id },
      data: {
        status: "SUCCESS",
        resultCode: parsed.resultCode,
        resultDesc: parsed.resultDesc,
        mpesaReceiptNumber: parsed.mpesaReceiptNumber,
      },
    });

    const amount = parsed.amount ?? record.amount;
    const reference = `mpesa-${record.checkoutRequestId}`;

    if (record.purpose === "WALLET_TOPUP") {
      await fundWallet(record.userId, amount, reference);
      await notify(
        record.userId,
        "Wallet funded",
        `KSh ${amount.toLocaleString()} added to your WIRRA Coins balance.`,
        "/dashboard"
      );
    } else if (record.purpose === "SUBSCRIPTION" && record.plan) {
      const profile = await prisma.professionalProfile.findUnique({ where: { userId: record.userId } });
      if (profile) {
        await fundWallet(record.userId, amount, reference);
        await prisma.$transaction(async (tx) => {
          await debitWalletInTx(tx, { userId: record.userId, amount, type: "SUBSCRIPTION" });
          await applyPlanChange(tx, profile.id, record.plan as PlanType);
        });
        await getSubscriptionSummary(profile.id);
        await notify(
          record.userId,
          "Subscription upgraded",
          `You're now on the ${record.plan} plan.`,
          "/dashboard/professional/subscription"
        );
      }
    }

    return ack;
  } catch (error) {
    console.error("M-Pesa callback processing failed", error);
    return ack;
  }
}
