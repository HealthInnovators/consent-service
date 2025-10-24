export interface NotificationAdapter {
  notify(target: { patientId: string; doctorId?: string }, message: string): Promise<void>;
}
