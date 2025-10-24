import { AuditEvent } from "../models/AuditEvent.js";

export interface AuditRepository {
  append(event: AuditEvent): Promise<void>; // append-only
  listByConsent(consentId: string): Promise<AuditEvent[]>;
  listBySubject(subjectId: string): Promise<AuditEvent[]>;
}
