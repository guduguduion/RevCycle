export interface EncounterRequest {
  patientId: number;
  serviceDate: string;
  diagnosisNotes?: string;
}

export interface EncounterResponse {
  encounterId: number;
  patientId: number;
  patientName: string;
  doctorId: number;
  doctorName: string;
  serviceDate: string;
  diagnosisNotes: string;
  charged: boolean;
  createdAt: string;
}
