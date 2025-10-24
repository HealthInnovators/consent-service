import { AuditAdapter } from "../../domain/ports/AuditAdapter.js";
import { AuditEvent } from "../../domain/models/AuditEvent.js";

export class SimpleAuditAdapter implements AuditAdapter {
  async write(event: AuditEvent): Promise<void> {
    // For now, just console.log; in prod, ship to immutable log store (e.g., WORM S3, Ledger DB)
    // eslint-disable-next-line no-console
    console.log("AUDIT", JSON.stringify(event));
  }
}
