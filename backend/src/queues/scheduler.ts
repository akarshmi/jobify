import { prisma } from "../lib/prisma";
import { emailQueue } from "./emailQueue";

export interface ScheduleInput {
  tenantId: string;
  senderId: string;
  recipient: string;
  subject: string;
  body: string;
  scheduledAt: Date;
  minDelayMs?: number;
  hourlyLimit?: number;
}

/**
 * Persists the email row first (source of truth), then enqueues a BullMQ
 * delayed job whose jobId == email.id. BullMQ dedupes on jobId, so a retry
 * of this call (e.g. after a crash) never creates a duplicate job —
 * this is what gives us idempotency.
 */
export async function scheduleEmail(input: ScheduleInput) {
  const email = await prisma.email.create({
    data: {
      tenantId: input.tenantId,
      senderId: input.senderId,
      recipient: input.recipient,
      subject: input.subject,
      body: input.body,
      scheduledAt: input.scheduledAt,
      minDelayMs: input.minDelayMs ?? Number(process.env.DEFAULT_MIN_DELAY_MS) ?? 2000,
      hourlyLimit: input.hourlyLimit ?? Number(process.env.DEFAULT_HOURLY_LIMIT) ?? 200,
      jobId: "", // placeholder, updated right after we know the id
    },
  });

  const jobId = email.id;
  await prisma.email.update({ where: { id: email.id }, data: { jobId } });

  const delay = Math.max(0, input.scheduledAt.getTime() - Date.now());
  await emailQueue.add(
    "send-email",
    { emailId: email.id },
    {
      jobId,
      delay,
      attempts: 5,
      backoff: { type: "exponential", delay: 5000 },
      removeOnComplete: 1000,
      removeOnFail: 1000,
    }
  );

  return email;
}

/**
 * Re-queues a job that was blocked by the hourly rate limit, delaying it
 * into the next hour window. Uses the SAME jobId so BullMQ treats it as
 * the same logical job (no duplicate).
 */
export async function rescheduleForNextWindow(emailId: string, nextRunAt: Date) {
  const delay = Math.max(0, nextRunAt.getTime() - Date.now());
  // Remove existing (completed/failed placeholder) job with this id if present, then re-add.
  const existing = await emailQueue.getJob(emailId);
  if (existing) await existing.remove().catch(() => {});

  await emailQueue.add(
    "send-email",
    { emailId },
    {
      jobId: emailId,
      delay,
      attempts: 5,
      backoff: { type: "exponential", delay: 5000 },
      removeOnComplete: 1000,
      removeOnFail: 1000,
    }
  );
}
