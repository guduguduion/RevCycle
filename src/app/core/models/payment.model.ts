export interface PaymentRequest {
  claimId: number;
  transactionReference?: string;
  adjustmentReason: string;
}

export interface PaymentResponse {
  paymentId: number;
  claimId: number;
  claimNumber: string;
  claimStatus: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  payerName: string;
  policyNumber: string;
  coverageLimit: number;
  serviceDate: string;
  totalBilledAmount: number;
  approvedAmount: number;
  insurancePayment: number;
  patientPayment: number;
  adjustmentAmount: number;
  adjustmentReason: string;
  transactionReference: string;
  datePosted: string;
  postedBy: string;
  createdAt: string;
}
