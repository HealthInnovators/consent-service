export interface AbdmArtifactRequest {
  patientId: string;
  doctorId?: string;
  purpose: string;
  dataTypes: string[];
  from: string;
  to: string;
}

export interface AbdmArtifact {
  id: string;
  status: "ACTIVE" | "REVOKED" | "EXPIRED";
  createdAt: string;
  validFrom: string;
  validTo: string;
  patientId: string;
  doctorId?: string;
  purpose: string;
  dataTypes: string[];
}
