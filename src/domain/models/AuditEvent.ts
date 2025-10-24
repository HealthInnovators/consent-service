export type AuditAction =
  | "ConsentCreated"
  | "ConsentValidated"
  | "ConsentRevoked"
  | "ConsentRead";

export interface AuditEvent {
  id: string;
  timestamp: string;
  action: AuditAction;
  actor: {
    sub: string;
    role?: string;
    client?: string;
  };
  subjectId?: string; // Patient.id
  consentId?: string;
  outcome: "success" | "failure";
  details?: Record<string, unknown>;
  requestId?: string;
}
