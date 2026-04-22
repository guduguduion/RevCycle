import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { EncounterRequest, EncounterResponse } from '../models/encounter.model';
import { PatientInsuranceResponse } from '../models/patient.model';

@Injectable({ providedIn: 'root' })
export class EncounterService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/encounters`;

  private _encounters = signal<EncounterResponse[]>([]);
  readonly encounters = this._encounters.asReadonly();

  private _loading = signal(false);
  readonly loading = this._loading.asReadonly();

  loadEncounters(): Observable<ApiResponse<EncounterResponse[]>> {
    this._loading.set(true);
    return this.http.get<ApiResponse<EncounterResponse[]>>(this.base).pipe(
      tap({
        next: res => { this._encounters.set(res.data ?? []); this._loading.set(false); },
        error: () => this._loading.set(false)
      })
    );
  }

  getById(id: number): Observable<ApiResponse<EncounterResponse>> {
    return this.http.get<ApiResponse<EncounterResponse>>(`${this.base}/${id}`);
  }

  getByPatient(patientId: number): Observable<ApiResponse<EncounterResponse[]>> {
    return this.http.get<ApiResponse<EncounterResponse[]>>(`${this.base}/patient/${patientId}`);
  }

  getPatientsForSelection(): Observable<ApiResponse<PatientInsuranceResponse[]>> {
    return this.http.get<ApiResponse<PatientInsuranceResponse[]>>(`${this.base}/patients-for-selection`);
  }

  createEncounter(req: EncounterRequest): Observable<ApiResponse<EncounterResponse>> {
    return this.http.post<ApiResponse<EncounterResponse>>(this.base, req).pipe(
      tap(res => { if (res.success) this._encounters.update(list => [res.data, ...list]); })
    );
  }
}
