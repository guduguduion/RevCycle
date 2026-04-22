export type ClaimStatus = 'DRAFT' | 'APPROVED' | 'DENIED' | 'PAYMENT_PROCESSED';

export interface ClaimRequest {
  encounterId: number;
  payerId: number;
}

export interface ClaimResponse {
  claimId: number;
  encounterId: number;
  patientId: number;
  patientName: string;
  payerId: number;
  payerName: string;
  claimNumber: string;
  status: ClaimStatus;
  totalBilledAmount: number;
  approvedAmount: number;
  decisionReasons: string[];
  createdAt: string;
  previousStatus: string;
  statusChangedAt: string;
  statusChangedByUserId: number;
}
