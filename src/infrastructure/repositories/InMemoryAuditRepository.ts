import { AuditRepository } from "../../domain/ports/AuditRepository.js";
import { AuditEvent } from "../../domain/models/AuditEvent.js";

export class InMemoryAuditRepository implements AuditRepository {
  private events: AuditEvent[] = [];
  async append(event: AuditEvent): Promise<void> {
    // append-only, immutable push
    this.events = [...this.events, event];
  }
  async listByConsent(consentId: string): Promise<AuditEvent[]> {
    return this.events.filter((e) => e.consentId === consentId);
  }
  async listBySubject(subjectId: string): Promise<AuditEvent[]> {
    return this.events.filter((e) => e.subjectId === subjectId);
  }
}
