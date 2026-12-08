import { prisma } from "@/lib/prisma";
import { sendPushToUser } from "@/lib/push";

export async function notify(
  userId: string,
  title: string,
  body: string,
  link?: string,
  type: string = "general"
) {
  const notification = await prisma.notification.create({
    data: { userId, title, body, link, type },
  });

  // Best-effort: a push failure (or push not configured at all) must never
  // break notify()'s existing, unchanged behavior for web-only users.
  sendPushToUser(userId, title, body, link).catch((error) => {
    console.error("sendPushToUser failed", error);
  });

  return notification;
}
