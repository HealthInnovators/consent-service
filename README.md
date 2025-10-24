# Consent Service (HonoJS)

Clean Architecture service to manage patient consent lifecycle. Implements mock ABDM Sandbox adapter, FHIR R4 mapping, and immutable audit logs.

## Quick Start

```bash
cp .env.example .env
pnpm i # or npm i / yarn
pnpm dev
# GET http://localhost:8080/health
```

## Endpoints
- POST `/consent/create` — create consent (alias: `/consent/request`)
- GET `/consent/:id` — fetch consent
- POST `/consent/validate` — validate consent (alias: GET `/consent/status?id=`)
- POST `/consent/revoke` — revoke consent
- GET `/consent/history?subjectId=` — audit trail

## Request Examples

Create:
```bash
curl -s localhost:8080/consent/create \
  -H 'content-type: application/json' \
  -d '{"patientId":"pat-1","doctorId":"doc-1","purpose":"treatment","dataTypes":["DocumentReference"],"from":"2025-01-01T00:00:00Z","to":"2025-12-31T23:59:59Z"}'
```

Validate:
```bash
curl -s localhost:8080/consent/validate -H 'content-type: application/json' -d '{"consentId":"<id>"}'
```

Revoke:
```bash
curl -s localhost:8080/consent/revoke -H 'content-type: application/json' -d '{"consentId":"<id>"}'
```

## Architecture
- Presentation: Hono routes
- Application: `ConsentAppService`
- Domain: models + ports
- Infrastructure: adapters (ABDM mock, FHIR, Audit), repositories (in-memory)

Replace in-memory stores with PostgreSQL/Redis and Audit to WORM storage for immutability. Integrate `SimpleAuthAdapter` with Keycloak JWT verification.

## Testing
```bash
pnpm test
```
