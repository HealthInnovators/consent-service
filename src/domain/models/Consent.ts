export type ConsentStatus = "active" | "revoked" | "expired" | "draft";

export interface ConsentScope {
  purpose: string; // e.g., "treatment", "research"
  dataTypes: string[]; // e.g., ["DocumentReference", "Observation"]
  from: string; // ISO date
  to: string; // ISO date
}

export interface ConsentParty {
  patientId: string; // FHIR Patient.id
  doctorId?: string; // FHIR Practitioner.id
  requesterSystem?: string; // service client id
}

export interface ConsentRecord {
  id: string;
  status: ConsentStatus;
  scope: ConsentScope;
  party: ConsentParty;
  createdAt: string;
  updatedAt: string;
  abdmArtifactId?: string;
  fhirConsentId?: string;
  revokedAt?: string;
}
