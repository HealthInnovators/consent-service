import { randomUUID } from "crypto";
import { ConsentRecord, ConsentStatus } from "../domain/models/Consent.js";
import { AbdmAdapter } from "../domain/ports/AbdmAdapter.js";
import { FhirAdapter } from "../domain/ports/FhirAdapter.js";
import { ConsentRepository } from "../domain/ports/ConsentRepository.js";
import { AuditRepository } from "../domain/ports/AuditRepository.js";
import { AuditEvent } from "../domain/models/AuditEvent.js";

export class ConsentAppService {
  constructor(
    private readonly abdm: AbdmAdapter,
    private readonly fhir: FhirAdapter,
    private readonly consents: ConsentRepository,
    private readonly audits: AuditRepository
  ) {}

  private async audit(event: Omit<AuditEvent, "id" | "timestamp">) {
    const full: AuditEvent = {
      id: randomUUID(),
      timestamp: new Date().toISOString(),
      ...event,
    };
    await this.audits.append(full);
    return full;
  }

  async create(input: {
    patientId: string;
    doctorId?: string;
    purpose: string;
    dataTypes: string[];
    from: string;
    to: string;
    actor: { sub: string; role?: string; client?: string };
    requestId?: string;
  }): Promise<ConsentRecord> {
    const artifact = await this.abdm.createArtifact({
      patientId: input.patientId,
      doctorId: input.doctorId,
      purpose: input.purpose,
      dataTypes: input.dataTypes,
      from: input.from,
      to: input.to,
    });

    const now = new Date().toISOString();
    const consent: ConsentRecord = {
      id: randomUUID(),
      status: "active",
      scope: { purpose: input.purpose, dataTypes: input.dataTypes, from: input.from, to: input.to },
      party: { patientId: input.patientId, doctorId: input.doctorId, requesterSystem: input.actor.client },
      createdAt: now,
      updatedAt: now,
      abdmArtifactId: artifact.id,
    };

    // create FHIR view (id may be same as consent.id for now)
    const fhir = this.fhir.toFhir(consent);
    consent.fhirConsentId = fhir.id;

    await this.consents.save(consent);
    await this.audit({
      action: "ConsentCreated",
      actor: input.actor,
      consentId: consent.id,
      subjectId: input.patientId,
      outcome: "success",
      details: { abdmArtifactId: artifact.id },
      requestId: input.requestId,
    });
    return consent;
  }

  async get(id: string, actor: { sub: string; role?: string; client?: string }, requestId?: string) {
    const consent = await this.consents.getById(id);
    await this.audit({ action: "ConsentRead", actor, consentId: id, subjectId: consent?.party.patientId, outcome: consent ? "success" : "failure", requestId });
    return consent;
  }

  async validate(input: { consentId: string; actor: { sub: string; role?: string; client?: string }; requestId?: string }) {
    const consent = await this.consents.getById(input.consentId);
    if (!consent) {
      await this.audit({ action: "ConsentValidated", actor: input.actor, consentId: input.consentId, outcome: "failure", details: { reason: "not_found" }, requestId: input.requestId });
      return { valid: false, reason: "not_found" } as const;
    }
    const art = consent.abdmArtifactId ? await this.abdm.verifyArtifact(consent.abdmArtifactId) : null;
    const nowIso = new Date().toISOString();

    let status: ConsentStatus = consent.status;
    if (art?.status === "REVOKED") status = "revoked";
    else if (art?.status === "EXPIRED" || nowIso > consent.scope.to) status = "expired";
    else status = "active";

    if (status !== consent.status) {
      consent.status = status;
      consent.updatedAt = nowIso;
      await this.consents.update(consent);
    }

    const valid = status === "active" && nowIso >= consent.scope.from && nowIso <= consent.scope.to;

    await this.audit({ action: "ConsentValidated", actor: input.actor, consentId: consent.id, subjectId: consent.party.patientId, outcome: valid ? "success" : "failure", details: { status }, requestId: input.requestId });

    return { valid, status } as const;
  }

  async revoke(input: { consentId: string; actor: { sub: string; role?: string; client?: string }; requestId?: string }) {
    const consent = await this.consents.getById(input.consentId);
    if (!consent) throw new Error("Consent not found");

    if (consent.abdmArtifactId) await this.abdm.revokeArtifact(consent.abdmArtifactId);

    consent.status = "revoked";
    consent.revokedAt = new Date().toISOString();
    consent.updatedAt = consent.revokedAt;
    await this.consents.update(consent);

    await this.audit({ action: "ConsentRevoked", actor: input.actor, consentId: consent.id, subjectId: consent.party.patientId, outcome: "success", requestId: input.requestId });

    return consent;
  }
}
