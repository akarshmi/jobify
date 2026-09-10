import { Router } from "express";
import { prisma } from "../lib/prisma";
import { scheduleEmail } from "../queues/scheduler";

export const emailsRouter = Router();

// POST /api/emails/schedule
// Body: { tenantId, senderId, recipients: string[], subject, body, startTime, minDelayMs, hourlyLimit }
emailsRouter.post("/schedule", async (req, res) => {
  const { tenantId, senderId, recipients, subject, body, startTime, minDelayMs, hourlyLimit } = req.body;

  if (!tenantId || !senderId || !Array.isArray(recipients) || recipients.length === 0) {
    return res.status(400).json({ error: "tenantId, senderId, recipients[] are required" });
  }

  const start = startTime ? new Date(startTime) : new Date();
  const delayStep = minDelayMs ?? 2000;

  const created = [];
  for (let i = 0; i < recipients.length; i++) {
    const scheduledAt = new Date(start.getTime() + i * delayStep);
    const email = await scheduleEmail({
      tenantId,
      senderId,
      recipient: recipients[i],
      subject,
      body,
      scheduledAt,
      minDelayMs: delayStep,
      hourlyLimit,
    });
    created.push(email);
  }

  res.status(201).json({ scheduled: created.length, emails: created });
});

// GET /api/emails/scheduled?tenantId=...
emailsRouter.get("/scheduled", async (req, res) => {
  const { tenantId } = req.query;
  const emails = await prisma.email.findMany({
    where: { tenantId: String(tenantId), status: "PENDING" },
    orderBy: { scheduledAt: "asc" },
  });
  res.json(emails);
});

// GET /api/emails/sent?tenantId=...
emailsRouter.get("/sent", async (req, res) => {
  const { tenantId } = req.query;
  const emails = await prisma.email.findMany({
    where: { tenantId: String(tenantId), status: { in: ["SENT", "FAILED"] } },
    orderBy: { sentAt: "desc" },
  });
  res.json(emails);
});
