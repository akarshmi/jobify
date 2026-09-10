import axios from "axios";
import { prisma } from "./prisma";

export async function notifyRateLimitHit(tenantId: string, senderEmail: string, limit: number) {
  const integ = await prisma.slackIntegration.findUnique({ where: { tenantId } });
  if (!integ) return; // not connected: no-op, no crash

  try {
    await axios.post(integ.webhookUrl, {
      text: `:warning: Hourly rate limit (${limit}) hit for sender *${senderEmail}*. Remaining emails have been rescheduled to the next hour window.`,
    });
  } catch (err) {
    console.error("Slack notify failed:", (err as Error).message);
  }
}
