import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { PaymentRequest, PaymentResponse } from '../models/payment.model';
import { ClaimResponse } from '../models/claim.model';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/payments`;

  private _payments = signal<PaymentResponse[]>([]);
  readonly payments = this._payments.asReadonly();

  private _loading = signal(false);
  readonly loading = this._loading.asReadonly();

  getApprovedClaims(): Observable<ApiResponse<ClaimResponse[]>> {
    return this.http.get<ApiResponse<ClaimResponse[]>>(`${this.base}/approved-claims`);
  }

  processPayment(req: PaymentRequest): Observable<ApiResponse<PaymentResponse>> {
    return this.http.post<ApiResponse<PaymentResponse>>(this.base, req).pipe(
      tap(res => { if (res.success) this._payments.update(list => [res.data, ...list]); })
    );
  }

  getPaymentsByClaim(claimId: number): Observable<ApiResponse<PaymentResponse[]>> {
    this._loading.set(true);
    return this.http.get<ApiResponse<PaymentResponse[]>>(`${this.base}/claim/${claimId}`).pipe(
      tap({
        next: res => { this._payments.set(res.data ?? []); this._loading.set(false); },
        error: () => this._loading.set(false)
      })
    );
  }

  getPaymentById(id: number): Observable<ApiResponse<PaymentResponse>> {
    return this.http.get<ApiResponse<PaymentResponse>>(`${this.base}/${id}`);
  }

  downloadInvoice(id: number): Observable<Blob> {
    return this.http.get(`${this.base}/${id}/invoice`, { responseType: 'blob' });
  }
}
