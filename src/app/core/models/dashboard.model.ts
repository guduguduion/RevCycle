export interface PieChartData {
  labels: string[];
  values: number[];
  percentages: number[];
  total: number;
}

export interface BarChartData {
  title: string;
  labels: string[];
  values: number[];
}

export interface DashboardResponse {
  totalBilledAmount: number;
  totalInsurancePayments: number;
  totalPatientPayments: number;
  totalAdjustments: number;
  totalClaims: number;
  draftClaims: number;
  approvedClaims: number;
  deniedClaims: number;
  processedClaims: number;
  denialRate: number;
  paymentPieChart: PieChartData;
  denialByReasonChart: BarChartData;
  denialByCategoryChart: BarChartData;
  claimStatusChart: BarChartData;
}
