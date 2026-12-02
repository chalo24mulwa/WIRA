import bcrypt from "bcryptjs";
import { Resend } from "resend";
import { prisma } from "@/lib/prisma";
import type { VerificationPurpose } from "@prisma/client";

const CODE_TTL_MINUTES = 15;
const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_SECONDS = 30;

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

const resendClient = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export function isEmailDeliveryConfigured() {
  return resendClient !== null;
}

export function isWhatsAppDeliveryConfigured() {
  return Boolean(
    process.env.WHATSAPP_ACCESS_TOKEN &&
      process.env.WHATSAPP_PHONE_NUMBER_ID &&
      process.env.WHATSAPP_TEMPLATE_NAME
  );
}

/**
 * Sends the code by email via Resend. Falls back to a server-side log (and
 * tells the caller nothing was actually delivered) when RESEND_API_KEY isn't
 * set, so local dev keeps working without any provider configured.
 */
async function deliverEmailCode(email: string, code: string): Promise<boolean> {
  if (!resendClient) {
    console.log(`[dev-mode email] Verification code for ${email}: ${code}`);
    return false;
  }
  const { error } = await resendClient.emails.send({
    from: process.env.EMAIL_FROM || "WIRRA <no-reply@wirra.co.ke>",
    to: email,
    subject: "Your WIRRA verification code",
    text: `Your WIRRA verification code is ${code}. It expires in ${CODE_TTL_MINUTES} minutes. If you didn't request this, you can ignore this email.`,
    html: `<div style="font-family:sans-serif;max-width:480px;margin:0 auto">
      <h2 style="color:#0f1e3d">Your WIRRA verification code</h2>
      <p style="font-size:28px;font-weight:700;letter-spacing:4px;color:#0f1e3d">${code}</p>
      <p style="color:#555">This code expires in ${CODE_TTL_MINUTES} minutes. If you didn't request this, you can ignore this email.</p>
    </div>`,
  });
  if (error) {
    throw new Error(`Resend send failed: ${error.message}`);
  }
  return true;
}

/**
 * Sends the code over WhatsApp via Meta's Business Cloud API, using a
 * pre-approved "Authentication" template whose body has a single {{1}}
 * variable for the code (configure WHATSAPP_TEMPLATE_NAME to match whatever
 * template you create and get approved in Meta Business Manager). Falls back
 * to a server-side log when the integration isn't configured yet.
 */
async function deliverWhatsAppCode(phoneE164: string, code: string): Promise<boolean> {
  if (!isWhatsAppDeliveryConfigured()) {
    console.log(`[dev-mode whatsapp] Verification code for ${phoneE164}: ${code}`);
    return false;
  }

  const apiVersion = process.env.WHATSAPP_API_VERSION || "v21.0";
  const to = phoneE164.replace(/^\+/, "");
  const res = await fetch(
    `https://graph.facebook.com/${apiVersion}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: process.env.WHATSAPP_TEMPLATE_NAME,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en_US" },
          components: [{ type: "body", parameters: [{ type: "text", text: code }] }],
        },
      }),
    }
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`WhatsApp send failed (${res.status}): ${detail}`);
  }
  return true;
}

/**
 * Creates a fresh verification code for the given purpose, invalidating any
 * still-pending code of the same purpose for the same user first (so a user
 * who requests several codes can only ever use the latest one). Returns
 * devCode only when nothing was actually delivered (provider not configured
 * yet), so the UI can show an on-page fallback instead of silently failing.
 */
export async function issueVerificationCode(
  userId: string,
  purpose: VerificationPurpose,
  target: string
): Promise<{ devCode?: string }> {
  const recent = await prisma.verificationToken.findFirst({
    where: { userId, purpose, consumedAt: null },
    orderBy: { createdAt: "desc" },
  });
  if (recent && recent.createdAt.getTime() > Date.now() - RESEND_COOLDOWN_SECONDS * 1000) {
    throw new Error("RESEND_TOO_SOON");
  }

  await prisma.verificationToken.updateMany({
    where: { userId, purpose, consumedAt: null },
    data: { consumedAt: new Date() },
  });

  const code = generateCode();
  const codeHash = await bcrypt.hash(code, 10);

  await prisma.verificationToken.create({
    data: {
      userId,
      purpose,
      target,
      codeHash,
      expiresAt: new Date(Date.now() + CODE_TTL_MINUTES * 60_000),
    },
  });

  const channel = purpose === "PHONE_VERIFY" || purpose === "PHONE_CHANGE" ? "whatsapp" : "email";
  let delivered: boolean;
  try {
    delivered = channel === "whatsapp" ? await deliverWhatsAppCode(target, code) : await deliverEmailCode(target, code);
  } catch (error) {
    // A configured provider rejecting or failing a send should never strand
    // the user mid-signup — fall back to the on-page code (same as the
    // "not configured" case) while logging loudly so the real cause gets
    // noticed and fixed.
    console.error(`Verification code delivery failed (${channel}, ${purpose}):`, error);
    delivered = false;
  }

  return delivered ? {} : { devCode: code };
}

export class VerificationError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export async function consumeVerificationCode(
  userId: string,
  purpose: VerificationPurpose,
  submittedCode: string
) {
  const token = await prisma.verificationToken.findFirst({
    where: { userId, purpose, consumedAt: null },
    orderBy: { createdAt: "desc" },
  });

  if (!token) throw new VerificationError("No pending verification code. Request a new one.");
  if (token.expiresAt.getTime() < Date.now()) {
    throw new VerificationError("This code has expired. Request a new one.");
  }
  if (token.attempts >= MAX_ATTEMPTS) {
    throw new VerificationError("Too many attempts. Request a new code.");
  }

  const valid = await bcrypt.compare(submittedCode, token.codeHash);
  if (!valid) {
    await prisma.verificationToken.update({
      where: { id: token.id },
      data: { attempts: { increment: 1 } },
    });
    throw new VerificationError("Incorrect code.");
  }

  await prisma.verificationToken.update({
    where: { id: token.id },
    data: { consumedAt: new Date() },
  });

  return token;
}
