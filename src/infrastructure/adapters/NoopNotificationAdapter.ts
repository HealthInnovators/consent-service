import { NotificationAdapter } from "../../domain/ports/NotificationAdapter.js";

export class NoopNotificationAdapter implements NotificationAdapter {
  async notify(): Promise<void> {
    return;
  }
}
