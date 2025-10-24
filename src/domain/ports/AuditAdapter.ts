import { AuditEvent } from "../models/AuditEvent.js";

export interface AuditAdapter {
  write(event: AuditEvent): Promise<void>;
}
