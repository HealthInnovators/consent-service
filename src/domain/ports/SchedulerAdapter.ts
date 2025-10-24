export interface SchedulerAdapter {
  scheduleExpiry(consentId: string, atIso: string): Promise<void>;
}
