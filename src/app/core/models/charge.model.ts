export interface ChargeEntryRequest {
  encounterId: number;
  icdCode: string;
  cptCode: string;
  units: number;
}

export interface ChargeEntryResponse {
  chargeId: number;
  encounterId: number;
  icdCode: string;
  icdDescription: string;
  cptCode: string;
  cptDescription: string;
  units: number;
  chargeAmount: number;
  createdAt: string;
}

export interface IcdMaster {
  icdCode: string;
  description: string;
  isActive: boolean;
}

export interface CptMaster {
  cptCode: string;
  description: string;
  defaultCharge: number;
  isActive: boolean;
}
