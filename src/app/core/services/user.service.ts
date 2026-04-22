import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { CreateUserRequest, UpdateUserRequest, UserResponse } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/admin`;

  private _users = signal<UserResponse[]>([]);
  readonly users = this._users.asReadonly();

  private _loading = signal(false);
  readonly loading = this._loading.asReadonly();

  loadUsers(): Observable<ApiResponse<UserResponse[]>> {
    this._loading.set(true);
    return this.http.get<ApiResponse<UserResponse[]>>(`${this.base}/users`).pipe(
      tap({
        next: res => { this._users.set(res.data ?? []); this._loading.set(false); },
        error: () => this._loading.set(false)
      })
    );
  }

  getUserById(id: number): Observable<ApiResponse<UserResponse>> {
    return this.http.get<ApiResponse<UserResponse>>(`${this.base}/users/${id}`);
  }

  createUser(req: CreateUserRequest): Observable<ApiResponse<UserResponse>> {
    return this.http.post<ApiResponse<UserResponse>>(`${this.base}/users`, req).pipe(
      tap(res => { if (res.success) this._users.update(list => [...list, res.data]); })
    );
  }

  updateUser(id: number, req: UpdateUserRequest): Observable<ApiResponse<UserResponse>> {
    return this.http.put<ApiResponse<UserResponse>>(`${this.base}/users/${id}`, req).pipe(
      tap(res => {
        if (res.success) this._users.update(list => list.map(u => u.userId === id ? res.data : u));
      })
    );
  }

  toggleActive(id: number): Observable<ApiResponse<UserResponse>> {
    return this.http.patch<ApiResponse<UserResponse>>(`${this.base}/users/${id}/toggle-active`, {}).pipe(
      tap(res => {
        if (res.success) this._users.update(list => list.map(u => u.userId === id ? res.data : u));
      })
    );
  }

  getUsersByRole(role: string): Observable<ApiResponse<UserResponse[]>> {
    return this.http.get<ApiResponse<UserResponse[]>>(`${this.base}/users/role/${role}`);
  }

  getPayers(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/payers`);
  }

  getAuditLogs(limit = 100): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/audit-logs?limit=${limit}`);
  }

  getAuditLogsByEntity(type: string, id: number): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/audit-logs/entity/${type}/${id}`);
  }
}
