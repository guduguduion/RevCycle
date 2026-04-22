export type DenialStatus = 'OPEN' | 'DENIAL_VERIFIED';

export interface VerifyDenialRequest {
  reasonCode: string;
  category?: string;
  detailedReason: string;
}

export interface DenialResponse {
  denialId: number;
  claimId: number;
  claimNumber: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  denialDate: string;
  reasonCode: string;
  category: string;
  scrubReasons: string[];
  detailedReason: string;
  status: DenialStatus;
  verifiedByName: string;
  verifiedAt: string;
  createdAt: string;
}
