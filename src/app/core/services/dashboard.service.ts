import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { DashboardResponse, PieChartData, BarChartData } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/dashboard`;

  private _dashboard = signal<DashboardResponse | null>(null);
  readonly dashboard = this._dashboard.asReadonly();

  private _loading = signal(false);
  readonly loading = this._loading.asReadonly();

  loadDashboard(): Observable<ApiResponse<DashboardResponse>> {
    this._loading.set(true);
    return this.http.get<ApiResponse<DashboardResponse>>(this.base).pipe(
      tap({
        next: res => { this._dashboard.set(res.data); this._loading.set(false); },
        error: () => this._loading.set(false)
      })
    );
  }

  getPaymentPieChart(): Observable<ApiResponse<PieChartData>> {
    return this.http.get<ApiResponse<PieChartData>>(`${this.base}/payment-pie-chart`);
  }

  getDenialByReasonChart(): Observable<ApiResponse<BarChartData>> {
    return this.http.get<ApiResponse<BarChartData>>(`${this.base}/denial-by-reason-chart`);
  }

  getDenialByCategoryChart(): Observable<ApiResponse<BarChartData>> {
    return this.http.get<ApiResponse<BarChartData>>(`${this.base}/denial-by-category-chart`);
  }
}
