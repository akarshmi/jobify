import { Client } from "@elastic/elasticsearch";

export const esClient = new Client({ node: process.env.ELASTIC_URL || "http://localhost:9200" });

export const EMAIL_INDEX = "emails";

export async function indexEmail(doc: {
  id: string;
  recipient: string;
  subject: string;
  body: string;
  status: string;
  scheduledAt: string;
  sentAt?: string | null;
  tenantId: string;
}) {
  await esClient.index({
    index: EMAIL_INDEX,
    id: doc.id,
    document: doc,
  });
}

export async function searchEmails(tenantId: string, q: string) {
  const result = await esClient.search({
    index: EMAIL_INDEX,
    query: {
      bool: {
        must: [{ multi_match: { query: q, fields: ["subject", "body", "recipient"] } }],
        filter: [{ term: { tenantId } }],
      },
    },
  });
  return result.hits.hits.map((h) => h._source);
}
