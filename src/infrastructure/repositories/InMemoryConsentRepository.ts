import { ConsentRepository } from "../../domain/ports/ConsentRepository.js";
import { ConsentRecord } from "../../domain/models/Consent.js";

export class InMemoryConsentRepository implements ConsentRepository {
  private store = new Map<string, ConsentRecord>();

  async save(consent: ConsentRecord): Promise<void> {
    this.store.set(consent.id, { ...consent });
  }
  async getById(id: string): Promise<ConsentRecord | null> {
    return this.store.get(id) || null;
  }
  async update(consent: ConsentRecord): Promise<void> {
    this.store.set(consent.id, { ...consent });
  }
  async listBySubject(subjectId: string): Promise<ConsentRecord[]> {
    return Array.from(this.store.values()).filter((c) => c.party.patientId === subjectId);
  }
}
