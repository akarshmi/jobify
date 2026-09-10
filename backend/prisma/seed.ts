import "dotenv/config";
import nodemailer from "nodemailer";
import { prisma } from "../src/lib/prisma";

async function main() {
  // Creates a throwaway Ethereal test account (free, no signup needed)
  const testAccount = await nodemailer.createTestAccount();

  const sender = await prisma.sender.create({
    data: {
      tenantId: "demo-tenant",
      email: testAccount.user,
      smtpUser: testAccount.user,
      smtpPass: testAccount.pass,
      smtpHost: "smtp.ethereal.email",
      smtpPort: 587,
    },
  });

  console.log("Created sender:", sender);
  console.log("Ethereal inbox: https://ethereal.email/login");
  console.log("  user:", testAccount.user);
  console.log("  pass:", testAccount.pass);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
