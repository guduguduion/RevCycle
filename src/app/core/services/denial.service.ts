import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { VerifyDenialRequest, DenialResponse } from '../models/denial.model';

@Injectable({ providedIn: 'root' })
export class DenialService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/denials`;

  private _denials = signal<DenialResponse[]>([]);
  readonly denials = this._denials.asReadonly();

  private _loading = signal(false);
  readonly loading = this._loading.asReadonly();

  loadOpenDenials(): Observable<ApiResponse<DenialResponse[]>> {
    this._loading.set(true);
    return this.http.get<ApiResponse<DenialResponse[]>>(`${this.base}/open`).pipe(
      tap({
        next: res => { this._denials.set(res.data ?? []); this._loading.set(false); },
        error: () => this._loading.set(false)
      })
    );
  }

  loadAllDenials(): Observable<ApiResponse<DenialResponse[]>> {
    this._loading.set(true);
    return this.http.get<ApiResponse<DenialResponse[]>>(this.base).pipe(
      tap({
        next: res => { this._denials.set(res.data ?? []); this._loading.set(false); },
        error: () => this._loading.set(false)
      })
    );
  }

  getDenialsByStatus(status: string): Observable<ApiResponse<DenialResponse[]>> {
    return this.http.get<ApiResponse<DenialResponse[]>>(`${this.base}/status/${status}`);
  }

  getDenialsByClaim(claimId: number): Observable<ApiResponse<DenialResponse[]>> {
    return this.http.get<ApiResponse<DenialResponse[]>>(`${this.base}/claim/${claimId}`);
  }

  verifyDenial(id: number, req: VerifyDenialRequest): Observable<ApiResponse<DenialResponse>> {
    return this.http.patch<ApiResponse<DenialResponse>>(`${this.base}/${id}/verify`, req).pipe(
      tap(res => {
        if (res.success) this._denials.update(list => list.map(d => d.denialId === id ? res.data : d));
      })
    );
  }

  downloadReport(id: number): Observable<Blob> {
    return this.http.get(`${this.base}/${id}/report`, { responseType: 'blob' });
  }
}
