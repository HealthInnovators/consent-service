import { ConsentRecord } from "../models/Consent.js";

export interface ConsentRepository {
  save(consent: ConsentRecord): Promise<void>;
  getById(id: string): Promise<ConsentRecord | null>;
  update(consent: ConsentRecord): Promise<void>;
  listBySubject(subjectId: string): Promise<ConsentRecord[]>;
}
