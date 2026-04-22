export type EligibilityStatus = 'ACTIVE' | 'INACTIVE';

export interface PatientInsuranceRequest {
  name: string;
  dob: string;
  gender: string;
  phone: string;
  email?: string;
  address?: string;
  payerName: string;
  policyNumber: string;
  coverageDetails: string;
  coverageLimit: number;
  eligibilityStatus: EligibilityStatus;
}

export interface PatientInsuranceResponse {
  patientId: number;
  name: string;
  dob: string;
  gender: string;
  phone: string;
  email: string;
  address: string;
  visitedDoctor: boolean;
  payerId: number;
  payerName: string;
  insuranceId: number;
  policyNumber: string;
  coverageDetails: string;
  coverageLimit: number;
  eligibilityStatus: EligibilityStatus;
  createdAt: string;
}

export interface InsuranceResponse {
  insuranceId: number;
  patientId: number;
  patientName: string;
  payerId: number;
  payerName: string;
  policyNumber: string;
  coverageDetails: string;
  coverageLimit: number;
  eligibilityStatus: EligibilityStatus;
  createdAt: string;
}

export interface Payer {
  payerId: number;
  payerName: string;
}
