import { SITE_URL } from "@/lib/constants";

/**
 * Thin wrapper around Safaricom's Daraja API (OAuth + Lipa Na M-Pesa Online
 * / STK Push). Sandbox-only for now — MPESA_ENV selects the base URL, and
 * all other MPESA_* vars come from the app's own Daraja sandbox app. Mirrors
 * the optional-feature pattern used by push.ts: if credentials aren't
 * configured, callers get a clear error instead of a silent no-op, since
 * (unlike push) there is no safe way to "skip" initiating a payment.
 */

const BASE_URL =
  process.env.MPESA_ENV === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";

function getCredentials() {
  const consumerKey = process.env.MPESA_CONSUMER_KEY;
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
  const shortcode = process.env.MPESA_SHORTCODE;
  const passkey = process.env.MPESA_PASSKEY;
  if (!consumerKey || !consumerSecret || !shortcode || !passkey) {
    throw new Error("M-Pesa is not configured (missing MPESA_* environment variables).");
  }
  return { consumerKey, consumerSecret, shortcode, passkey };
}

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.token;
  }
  const { consumerKey, consumerSecret } = getCredentials();
  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString("base64");

  const res = await fetch(`${BASE_URL}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${auth}` },
  });
  if (!res.ok) {
    throw new Error(`M-Pesa OAuth failed: ${res.status} ${await res.text()}`);
  }
  const data = await res.json();
  cachedToken = {
    token: data.access_token,
    // Safaricom tokens last ~3600s; refresh a minute early.
    expiresAt: Date.now() + (Number(data.expires_in ?? 3599) - 60) * 1000,
  };
  return cachedToken.token;
}

function timestamp() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    now.getFullYear().toString() +
    pad(now.getMonth() + 1) +
    pad(now.getDate()) +
    pad(now.getHours()) +
    pad(now.getMinutes()) +
    pad(now.getSeconds())
  );
}

/** Converts our canonical +254XXXXXXXXX phone format to Safaricom's 254XXXXXXXXX. */
export function toMsisdn(normalizedPhone: string): string {
  return normalizedPhone.replace(/^\+/, "");
}

export type StkPushResult = {
  merchantRequestId: string;
  checkoutRequestId: string;
  responseCode: string;
  customerMessage: string;
};

/**
 * Initiates an STK Push ("Lipa Na M-Pesa Online"). Resolves once Safaricom
 * has *accepted* the request (customer's phone is being prompted) — the
 * actual payment result arrives later at /api/mpesa/callback.
 */
export async function initiateStkPush(params: {
  phone: string; // canonical +254XXXXXXXXX
  amount: number;
  accountReference: string;
  transactionDesc: string;
}): Promise<StkPushResult> {
  const { shortcode, passkey } = getCredentials();
  const token = await getAccessToken();
  const ts = timestamp();
  const password = Buffer.from(`${shortcode}${passkey}${ts}`).toString("base64");
  const msisdn = toMsisdn(params.phone);

  const res = await fetch(`${BASE_URL}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: ts,
      TransactionType: "CustomerPayBillOnline",
      Amount: Math.max(1, Math.round(params.amount)),
      PartyA: msisdn,
      PartyB: shortcode,
      PhoneNumber: msisdn,
      CallBackURL: `${SITE_URL}/api/mpesa/callback`,
      AccountReference: params.accountReference.slice(0, 12),
      TransactionDesc: params.transactionDesc.slice(0, 13),
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ResponseCode !== "0") {
    throw new Error(
      `M-Pesa STK push rejected: ${data.errorMessage ?? data.ResponseDescription ?? res.status}`
    );
  }

  return {
    merchantRequestId: data.MerchantRequestID,
    checkoutRequestId: data.CheckoutRequestID,
    responseCode: data.ResponseCode,
    customerMessage: data.CustomerMessage,
  };
}

export type StkCallbackPayload = {
  checkoutRequestId: string;
  merchantRequestId: string;
  resultCode: number;
  resultDesc: string;
  mpesaReceiptNumber: string | null;
  amount: number | null;
};

/** Parses Safaricom's STK callback body into a flat, easier-to-use shape. */
export function parseStkCallback(body: unknown): StkCallbackPayload | null {
  const stkCallback = (body as { Body?: { stkCallback?: Record<string, unknown> } })?.Body?.stkCallback;
  if (!stkCallback || typeof stkCallback.CheckoutRequestID !== "string") return null;

  const items = ((stkCallback.CallbackMetadata as { Item?: Array<{ Name: string; Value?: unknown }> } | undefined)
    ?.Item ?? []) as Array<{ Name: string; Value?: unknown }>;
  const findItem = (name: string) => items.find((i) => i.Name === name)?.Value;

  return {
    checkoutRequestId: stkCallback.CheckoutRequestID as string,
    merchantRequestId: stkCallback.MerchantRequestID as string,
    resultCode: Number(stkCallback.ResultCode),
    resultDesc: String(stkCallback.ResultDesc ?? ""),
    mpesaReceiptNumber: (findItem("MpesaReceiptNumber") as string) ?? null,
    amount: findItem("Amount") != null ? Number(findItem("Amount")) : null,
  };
}
