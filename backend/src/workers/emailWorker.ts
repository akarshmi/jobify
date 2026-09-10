import "dotenv/config";
import { Worker, Job } from "bullmq";
import { connection } from "../lib/redis";
import { prisma } from "../lib/prisma";
import { sendMail } from "../lib/mailer";
import { tryConsumeRateLimit, nextHourWindowStart } from "../lib/rateLimiter";
import { notifyRateLimitHit } from "../lib/slack";
import { indexEmail } from "../lib/elastic";
import { rescheduleForNextWindow } from "../queues/scheduler";
import { EmailJobData } from "../queues/emailQueue";

const CONCURRENCY = Number(process.env.WORKER_CONCURRENCY) || 5;

const worker = new Worker<EmailJobData>(
  "email-send",
  async (job: Job<EmailJobData>) => {
    const email = await prisma.email.findUnique({
      where: { id: job.data.emailId },
      include: { sender: true },
    });
    if (!email) return; // nothing to do (deleted)

    // Idempotency guard: if already sent, skip (covers restart/duplicate-delivery races).
    if (email.status === "SENT") return;

    // Per-sender minimum delay between sends (mimics provider throttling).
    if (email.minDelayMs > 0) {
      await new Promise((r) => setTimeout(r, email.minDelayMs));
    }

    // Hourly rate limit check (Redis atomic counter, safe across workers).
    const allowed = await tryConsumeRateLimit(email.senderId, email.hourlyLimit);
    if (!allowed) {
      const nextRun = nextHourWindowStart();
      await rescheduleForNextWindow(email.id, nextRun);
      await notifyRateLimitHit(email.tenantId, email.sender.email, email.hourlyLimit);
      return; // job re-added for next window; this attempt exits cleanly
    }

    try {
      await sendMail(email.sender.smtpUser, email.sender.smtpPass, email.recipient, email.subject, email.body);
      const updated = await prisma.email.update({
        where: { id: email.id },
        data: { status: "SENT", sentAt: new Date() },
      });
      await indexEmail({
        id: updated.id,
        recipient: updated.recipient,
        subject: updated.subject,
        body: updated.body,
        status: updated.status,
        scheduledAt: updated.scheduledAt.toISOString(),
        sentAt: updated.sentAt?.toISOString(),
        tenantId: updated.tenantId,
      });
    } catch (err) {
      await prisma.email.update({
        where: { id: email.id },
        data: { status: "FAILED", failReason: (err as Error).message },
      });
      throw err; // let BullMQ retry with backoff
    }
  },
  { connection, concurrency: CONCURRENCY }
);

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed:`, err.message);
});

console.log(`Email worker started (concurrency=${CONCURRENCY})`);
