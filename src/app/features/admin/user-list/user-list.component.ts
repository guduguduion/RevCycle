import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { UserResponse } from '../../../core/models/user.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page-header d-flex align-items-end justify-content-between">
      <div>
        <h4><i class="bi bi-people me-2 text-primary"></i>User Management</h4>
        <p>Manage system users and their roles</p>
      </div>
      <a routerLink="/admin/users/new" class="btn btn-primary">
        <i class="bi bi-person-plus me-1"></i>Add User
      </a>
    </div>

    @if (toast()) {
      <div class="alert alert-fixed" [class.alert-success]="toast()!.type==='success'" [class.alert-danger]="toast()!.type==='error'">
        <i class="bi me-2" [class.bi-check-circle-fill]="toast()!.type==='success'" [class.bi-x-circle-fill]="toast()!.type==='error'"></i>
        {{ toast()!.msg }}
      </div>
    }

    <div class="rc-card">
      <div class="p-3 border-bottom d-flex align-items-center gap-3">
        <div class="input-group" style="max-width:300px;">
          <span class="input-group-text bg-white"><i class="bi bi-search text-muted"></i></span>
          <input type="text" class="form-control border-start-0" placeholder="Search users..."
                 [(ngModel)]="searchTerm" (ngModelChange)="onSearch()">
        </div>
        <select class="form-select" style="max-width:180px;" [(ngModel)]="roleFilter" (ngModelChange)="onSearch()">
          <option value="">All Roles</option>
          <option>ADMIN</option>
          <option>FRONT_DESK</option>
          <option>DOCTOR</option>
          <option>MEDICAL_CODER</option>
          <option>BILLER</option>
          <option>PAYMENT_POSTER</option>
          <option>DENIAL_ANALYST</option>
        </select>
        <span class="text-muted ms-auto" style="font-size:.85rem;">{{ filtered().length }} users</span>
      </div>

      @if (loading()) {
        <div class="loading-overlay"><div class="spinner-border text-primary"></div></div>
      } @else {
        <div class="table-responsive">
          <table class="table rc-table mb-0">
            <thead>
              <tr>
                <th>#</th><th>Name</th><th>Email</th><th>Phone</th>
                <th>Role</th><th>Status</th><th>Created</th><th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @if (filtered().length === 0) {
                <tr><td colspan="8" class="text-center py-4 text-muted">No users found.</td></tr>
              }
              @for (user of filtered(); track user.userId; let i = $index) {
                <tr>
                  <td class="text-muted" style="font-size:.8rem;">{{ i + 1 }}</td>
                  <td>
                    <div class="d-flex align-items-center gap-2">
                      <div class="rounded-circle bg-primary-subtle text-primary fw-bold d-flex align-items-center justify-content-center"
                           style="width:32px;height:32px;font-size:.8rem;flex-shrink:0;">
                        {{ user.name.charAt(0) }}
                      </div>
                      <span class="fw-semibold">{{ user.name }}</span>
                    </div>
                  </td>
                  <td>{{ user.email }}</td>
                  <td>{{ user.phone || '—' }}</td>
                  <td><span class="badge bg-light text-dark border">{{ user.roleName }}</span></td>
                  <td>
                    <span class="badge rounded-pill" [class.bg-success]="user.isActive" [class.bg-danger]="!user.isActive">
                      {{ user.isActive ? 'Active' : 'Inactive' }}
                    </span>
                  </td>
                  <td style="font-size:.8rem;color:#64748b;">{{ user.createdAt | date:'MMM d, y' }}</td>
                  <td class="text-end">
                    <a [routerLink]="['/admin/users', user.userId, 'edit']" class="btn btn-sm btn-outline-primary me-1">
                      <i class="bi bi-pencil"></i>
                    </a>
                    <button class="btn btn-sm" (click)="toggleActive(user)"
                            [class.btn-outline-danger]="user.isActive"
                            [class.btn-outline-success]="!user.isActive"
                            [disabled]="togglingId() === user.userId">
                      <i class="bi" [class.bi-person-slash]="user.isActive" [class.bi-person-check]="!user.isActive"></i>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `
})
export class UserListComponent implements OnInit {
  private userSvc = inject(UserService);

  loading = this.userSvc.loading;
  users = this.userSvc.users;

  searchTerm = '';
  roleFilter = '';
  filtered = signal<UserResponse[]>([]);
  togglingId = signal<number | null>(null);
  toast = signal<{ msg: string; type: 'success' | 'error' } | null>(null);

  ngOnInit(): void {
    this.userSvc.loadUsers().subscribe(() => this.onSearch());
  }

  onSearch(): void {
    const term = this.searchTerm.toLowerCase();
    this.filtered.set(
      this.users().filter(u =>
        (!term || u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)) &&
        (!this.roleFilter || u.roleName === this.roleFilter)
      )
    );
  }

  toggleActive(user: UserResponse): void {
    this.togglingId.set(user.userId);
    this.userSvc.toggleActive(user.userId).subscribe({
      next: () => {
        this.togglingId.set(null);
        this.onSearch();
        this.showToast(`User ${user.isActive ? 'deactivated' : 'activated'} successfully.`, 'success');
      },
      error: () => {
        this.togglingId.set(null);
        this.showToast('Failed to toggle user status.', 'error');
      }
    });
  }

  private showToast(msg: string, type: 'success' | 'error'): void {
    this.toast.set({ msg, type });
    setTimeout(() => this.toast.set(null), 3500);
  }
}
