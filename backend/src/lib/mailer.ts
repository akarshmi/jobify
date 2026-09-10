import nodemailer from "nodemailer";

export function buildTransport(smtpUser: string, smtpPass: string) {
  return nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false,
    auth: { user: smtpUser, pass: smtpPass },
  });
}

export async function sendMail(
  smtpUser: string,
  smtpPass: string,
  to: string,
  subject: string,
  html: string
) {
  const transport = buildTransport(smtpUser, smtpPass);
  const info = await transport.sendMail({ from: smtpUser, to, subject, html });
  return info; // info.messageId, nodemailer.getTestMessageUrl(info) for preview
}
