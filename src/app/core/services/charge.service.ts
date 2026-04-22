import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { ChargeEntryRequest, ChargeEntryResponse, IcdMaster, CptMaster } from '../models/charge.model';

@Injectable({ providedIn: 'root' })
export class ChargeService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/charges`;

  private _charges = signal<ChargeEntryResponse[]>([]);
  readonly charges = this._charges.asReadonly();

  private _loading = signal(false);
  readonly loading = this._loading.asReadonly();

  loadChargesByEncounter(encounterId: number): Observable<ApiResponse<ChargeEntryResponse[]>> {
    this._loading.set(true);
    return this.http.get<ApiResponse<ChargeEntryResponse[]>>(`${this.base}/encounter/${encounterId}`).pipe(
      tap({
        next: res => { this._charges.set(res.data ?? []); this._loading.set(false); },
        error: () => this._loading.set(false)
      })
    );
  }

  addCharge(req: ChargeEntryRequest): Observable<ApiResponse<ChargeEntryResponse>> {
    return this.http.post<ApiResponse<ChargeEntryResponse>>(this.base, req).pipe(
      tap(res => { if (res.success) this._charges.update(list => [...list, res.data]); })
    );
  }

  deleteCharge(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/${id}`).pipe(
      tap(res => { if (res.success) this._charges.update(list => list.filter(c => c.chargeId !== id)); })
    );
  }

  searchIcd(keyword?: string): Observable<ApiResponse<IcdMaster[]>> {
    const url = keyword ? `${this.base}/icd?keyword=${keyword}` : `${this.base}/icd`;
    return this.http.get<ApiResponse<IcdMaster[]>>(url);
  }

  searchCpt(keyword?: string): Observable<ApiResponse<CptMaster[]>> {
    const url = keyword ? `${this.base}/cpt?keyword=${keyword}` : `${this.base}/cpt`;
    return this.http.get<ApiResponse<CptMaster[]>>(url);
  }
}
