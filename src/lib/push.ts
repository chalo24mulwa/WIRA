import { prisma } from "@/lib/prisma";

// Push is entirely additive and optional: until FIREBASE_SERVICE_ACCOUNT_KEY
// is set, sendPushToUser() is a silent no-op, the same graceful-fallback
// pattern already used for RESEND_API_KEY / WHATSAPP_ACCESS_TOKEN. Nothing
// about the website's existing in-app notifications changes either way.
let appPromise: Promise<import("firebase-admin/app").App | null> | null = null;

async function getApp() {
  if (!appPromise) {
    appPromise = (async () => {
      const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
      if (!raw) return null;
      const { initializeApp, cert } = await import("firebase-admin/app");
      return initializeApp({ credential: cert(JSON.parse(raw)) });
    })();
  }
  return appPromise;
}

/**
 * Sends a push to every device the user has registered. Invalid/unregistered
 * tokens (the device uninstalled the app, etc.) are pruned from DeviceToken
 * so they stop being tried. Never throws — a push failure must never break
 * the caller's primary action (e.g. creating the in-app notification row).
 */
export async function sendPushToUser(userId: string, title: string, body: string, link?: string) {
  const app = await getApp();
  if (!app) return;

  const devices = await prisma.deviceToken.findMany({ where: { userId } });
  if (devices.length === 0) return;

  const { getMessaging } = await import("firebase-admin/messaging");
  const messaging = getMessaging(app);

  const results = await Promise.allSettled(
    devices.map((d) =>
      messaging.send({
        token: d.token,
        notification: { title, body },
        data: link ? { link } : undefined,
      })
    )
  );

  const staleTokens = devices
    .filter((_, i) => {
      const r = results[i];
      return r.status === "rejected" && /registration-token-not-registered|invalid-argument/.test(String(r.reason));
    })
    .map((d) => d.token);

  if (staleTokens.length > 0) {
    await prisma.deviceToken.deleteMany({ where: { token: { in: staleTokens } } });
  }
}
