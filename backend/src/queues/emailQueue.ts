import { Queue } from "bullmq";
import { connection } from "../lib/redis";

// Single queue for all email send jobs. Delayed jobs replace cron.
export const emailQueue = new Queue("email-send", { connection });

export interface EmailJobData {
  emailId: string; // Email.id (also used to derive deterministic jobId)
}
