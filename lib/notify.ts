import { emailAlert } from "@/lib/alert-emails";
import { announce } from "@/lib/live";
import { prisma } from "@/lib/prisma";
import { pushToDevices } from "@/lib/push";

/** Tell a user something happened: in the app, on the devices they switched on, and by email. */
export async function notify(input: {
  userId: string;
  alertId?: string;
  title: string;
  message: string;
  /** What a notification on a device opens. */
  path?: string;
  /** Nothing in it is about someone's own money, like the price of a coin. */
  isPublic?: boolean;
}): Promise<void> {
  const { userId, alertId, title, message, path = "/alerts", isPublic } = input;
  await prisma.notification.create({ data: { userId, alertId, title, message } });
  announce(userId, "notifications");
  const text = { title, message, path, isPublic };
  await Promise.all([pushToDevices(userId, text), emailAlert(userId, text)]);
}
