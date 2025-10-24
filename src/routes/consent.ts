import { Hono, type Context } from "hono";
import { z } from "zod";
import { ConsentAppService } from "../application/ConsentService.js";
import { MockAbdmAdapter } from "../infrastructure/adapters/MockAbdmAdapter.js";
import { SimpleFhirAdapter } from "../infrastructure/adapters/SimpleFhirAdapter.js";
import { InMemoryConsentRepository } from "../infrastructure/repositories/InMemoryConsentRepository.js";
import { InMemoryAuditRepository } from "../infrastructure/repositories/InMemoryAuditRepository.js";
import { SimpleAuditAdapter } from "../infrastructure/adapters/SimpleAuditAdapter.js";
import { SimpleAuthAdapter } from "../infrastructure/adapters/SimpleAuthAdapter.js";

// Simple container per-process
const abdm = new MockAbdmAdapter();
const fhir = new SimpleFhirAdapter();
const consentRepo = new InMemoryConsentRepository();
const auditRepo = new InMemoryAuditRepository();
const auditAdapter = new SimpleAuditAdapter();
const auth = new SimpleAuthAdapter();

const appService = new ConsentAppService(abdm, fhir, consentRepo, auditRepo);

const CreateSchema = z.object({
  patientId: z.string(),
  doctorId: z.string().optional(),
  purpose: z.string(),
  dataTypes: z.array(z.string()).min(1),
  from: z.string(),
  to: z.string(),
});

export const consentRoutes = new Hono();

// POST /consent/create (alias: /consent/request)
const handleCreate = async (c: Context) => {
  const body = await c.req.json().catch(() => ({}));
  const parsed = CreateSchema.safeParse(body);
  if (!parsed.success) return c.json({ error: parsed.error.flatten() }, 400);
  const actor = await auth.extractClaims(c.req.header("authorization"));
  const consent = await appService.create({ ...parsed.data, actor, requestId: c.req.header("x-request-id") || undefined });
  await auditAdapter.write({
    id: "-", // already immutably stored via repo; adapter echoes to console only
    timestamp: new Date().toISOString(),
    action: "ConsentCreated",
    actor,
    consentId: consent.id,
    subjectId: consent.party.patientId,
    outcome: "success",
  });
  return c.json({ consent });
};

consentRoutes.post("/create", handleCreate);
consentRoutes.post("/request", handleCreate);

// GET /consent/:id
consentRoutes.get(":id", async (c: Context) => {
  const actor = await auth.extractClaims(c.req.header("authorization"));
  const consent = await appService.get(c.req.param("id"), actor, c.req.header("x-request-id") || undefined);
  if (!consent) return c.json({ error: "not_found" }, 404);
  return c.json({ consent });
});

// POST /consent/validate (alias: GET /consent/status?id=)
consentRoutes.post("/validate", async (c: Context) => {
  const actor = await auth.extractClaims(c.req.header("authorization"));
  const { consentId } = await c.req.json().catch(() => ({}));
  if (!consentId) return c.json({ error: "consentId required" }, 400);
  const result = await appService.validate({ consentId, actor, requestId: c.req.header("x-request-id") || undefined });
  return c.json(result);
});

consentRoutes.get("/status", async (c: Context) => {
  const actor = await auth.extractClaims(c.req.header("authorization"));
  const consentId = c.req.query("id");
  if (!consentId) return c.json({ error: "id required" }, 400);
  const result = await appService.validate({ consentId, actor, requestId: c.req.header("x-request-id") || undefined });
  return c.json(result);
});

// POST /consent/revoke
consentRoutes.post("/revoke", async (c: Context) => {
  const actor = await auth.extractClaims(c.req.header("authorization"));
  const { consentId } = await c.req.json().catch(() => ({}));
  if (!consentId) return c.json({ error: "consentId required" }, 400);
  const consent = await appService.revoke({ consentId, actor, requestId: c.req.header("x-request-id") || undefined });
  return c.json({ consent });
});

// GET /consent/history?subjectId=
consentRoutes.get("/history", async (c: Context) => {
  const subjectId = c.req.query("subjectId");
  if (!subjectId) return c.json({ error: "subjectId required" }, 400);
  // Access the in-memory audit repo directly for now
  const events = await auditRepo.listBySubject(subjectId);
  return c.json({ events });
});
