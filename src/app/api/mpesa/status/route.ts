import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser, handleApiError, ApiError } from "@/lib/require-session";

/**
 * Polled by the client (web and native) after initiating an STK push, since
 * there is no websocket/SSE channel in this app — matches the polling
 * pattern already used everywhere else (notifications, messages, requests).
 */
export async function GET(request: Request) {
  try {
    const session = await requireUser();
    const checkoutRequestId = new URL(request.url).searchParams.get("checkoutRequestId");
    if (!checkoutRequestId) throw new ApiError("Missing checkoutRequestId.");

    const record = await prisma.mpesaTransaction.findUnique({ where: { checkoutRequestId } });
    if (!record || record.userId !== session.userId) {
      throw new ApiError("Transaction not found.", 404);
    }

    return NextResponse.json({
      status: record.status,
      resultDesc: record.resultDesc,
      mpesaReceiptNumber: record.mpesaReceiptNumber,
      amount: record.amount,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
