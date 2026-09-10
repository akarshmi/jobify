import { Router } from "express";
import axios from "axios";
import { prisma } from "../lib/prisma";

export const slackRouter = Router();

// GET /auth/slack?tenantId=xxx -> redirect to Slack authorize
slackRouter.get("/", (req, res) => {
  const { tenantId } = req.query;
  const url = new URL("https://slack.com/oauth/v2/authorize");
  url.searchParams.set("client_id", process.env.SLACK_CLIENT_ID!);
  url.searchParams.set("scope", "incoming-webhook,chat:write");
  url.searchParams.set("redirect_uri", process.env.SLACK_REDIRECT_URI!);
  url.searchParams.set("state", String(tenantId));
  res.redirect(url.toString());
});

// GET /auth/slack/callback
slackRouter.get("/callback", async (req, res) => {
  const { code, state: tenantId } = req.query;
  try {
    const { data } = await axios.post("https://slack.com/api/oauth.v2.access", null, {
      params: {
        client_id: process.env.SLACK_CLIENT_ID,
        client_secret: process.env.SLACK_CLIENT_SECRET,
        code,
        redirect_uri: process.env.SLACK_REDIRECT_URI,
      },
    });

    if (!data.ok) throw new Error(data.error);

    await prisma.slackIntegration.upsert({
      where: { tenantId: String(tenantId) },
      update: {
        accessToken: data.access_token,
        webhookUrl: data.incoming_webhook.url,
        channel: data.incoming_webhook.channel,
      },
      create: {
        tenantId: String(tenantId),
        accessToken: data.access_token,
        webhookUrl: data.incoming_webhook.url,
        channel: data.incoming_webhook.channel,
      },
    });

    res.redirect(`${process.env.FRONTEND_URL || "http://localhost:3000"}/dashboard?slack=connected`);
  } catch (err) {
    console.error(err);
    res.status(500).send("Slack OAuth failed");
  }
});
