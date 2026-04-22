import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { ClaimRequest, ClaimResponse } from '../models/claim.model';
import { EncounterResponse } from '../models/encounter.model';

@Injectable({ providedIn: 'root' })
export class ClaimService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/claims`;

  private _claims = signal<ClaimResponse[]>([]);
  readonly claims = this._claims.asReadonly();

  private _loading = signal(false);
  readonly loading = this._loading.asReadonly();

  loadClaims(): Observable<ApiResponse<ClaimResponse[]>> {
    this._loading.set(true);
    return this.http.get<ApiResponse<ClaimResponse[]>>(this.base).pipe(
      tap({
        next: res => { this._claims.set(res.data ?? []); this._loading.set(false); },
        error: () => this._loading.set(false)
      })
    );
  }

  getById(id: number): Observable<ApiResponse<ClaimResponse>> {
    return this.http.get<ApiResponse<ClaimResponse>>(`${this.base}/${id}`);
  }

  getByStatus(status: string): Observable<ApiResponse<ClaimResponse[]>> {
    return this.http.get<ApiResponse<ClaimResponse[]>>(`${this.base}/status/${status}`);
  }

  getHistory(id: number): Observable<ApiResponse<ClaimResponse>> {
    return this.http.get<ApiResponse<ClaimResponse>>(`${this.base}/${id}/history`);
  }

  getEncountersForClaim(): Observable<ApiResponse<EncounterResponse[]>> {
    return this.http.get<ApiResponse<EncounterResponse[]>>(`${this.base}/encounters-for-claim`);
  }

  createClaim(req: ClaimRequest): Observable<ApiResponse<ClaimResponse>> {
    return this.http.post<ApiResponse<ClaimResponse>>(this.base, req).pipe(
      tap(res => { if (res.success) this._claims.update(list => [res.data, ...list]); })
    );
  }

  scrubClaim(claimId: number): Observable<ApiResponse<ClaimResponse>> {
    return this.http.post<ApiResponse<ClaimResponse>>(`${this.base}/${claimId}/scrub`, {}).pipe(
      tap(res => {
        if (res.success) this._claims.update(list => list.map(c => c.claimId === claimId ? res.data : c));
      })
    );
  }
}
