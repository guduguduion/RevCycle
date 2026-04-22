import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { PatientInsuranceRequest, PatientInsuranceResponse, InsuranceResponse } from '../models/patient.model';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/patients`;

  private _patients = signal<PatientInsuranceResponse[]>([]);
  readonly patients = this._patients.asReadonly();

  private _loading = signal(false);
  readonly loading = this._loading.asReadonly();

  loadPatients(): Observable<ApiResponse<PatientInsuranceResponse[]>> {
    this._loading.set(true);
    return this.http.get<ApiResponse<PatientInsuranceResponse[]>>(this.base).pipe(
      tap({
        next: res => { this._patients.set(res.data ?? []); this._loading.set(false); },
        error: () => this._loading.set(false)
      })
    );
  }

  getPatientById(id: number): Observable<ApiResponse<PatientInsuranceResponse>> {
    return this.http.get<ApiResponse<PatientInsuranceResponse>>(`${this.base}/${id}`);
  }

  registerPatient(req: PatientInsuranceRequest): Observable<ApiResponse<PatientInsuranceResponse>> {
    return this.http.post<ApiResponse<PatientInsuranceResponse>>(`${this.base}/register`, req).pipe(
      tap(res => { if (res.success) this._patients.update(list => [...list, res.data]); })
    );
  }

  updatePatient(id: number, req: PatientInsuranceRequest): Observable<ApiResponse<PatientInsuranceResponse>> {
    return this.http.put<ApiResponse<PatientInsuranceResponse>>(`${this.base}/${id}`, req).pipe(
      tap(res => {
        if (res.success) this._patients.update(list => list.map(p => p.patientId === id ? res.data : p));
      })
    );
  }

  deletePatient(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/${id}`).pipe(
      tap(res => { if (res.success) this._patients.update(list => list.filter(p => p.patientId !== id)); })
    );
  }

  getPatientInsurance(patientId: number): Observable<ApiResponse<InsuranceResponse[]>> {
    return this.http.get<ApiResponse<InsuranceResponse[]>>(`${this.base}/${patientId}/insurance`);
  }
}
