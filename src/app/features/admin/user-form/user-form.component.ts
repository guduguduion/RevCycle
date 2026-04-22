import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { ROLE_OPTIONS } from '../../../core/models/user.model';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-header">
      <h4><i class="bi bi-person-gear me-2 text-primary"></i>{{ isEdit ? 'Edit User' : 'Create User' }}</h4>
      <p>{{ isEdit ? 'Update user information and role' : 'Add a new system user' }}</p>
    </div>

    @if (toast()) {
      <div class="alert alert-fixed" [class.alert-success]="toast()!.type==='success'" [class.alert-danger]="toast()!.type==='error'">
        {{ toast()!.msg }}
      </div>
    }

    <div class="row">
      <div class="col-lg-7">
        <div class="rc-card p-4">
          @if (loadingUser()) {
            <div class="loading-overlay"><div class="spinner-border text-primary"></div></div>
          } @else {
            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="row g-3">
                <div class="col-12">
                  <label class="rc-form-label">Full Name <span class="text-danger">*</span></label>
                  <input type="text" class="form-control" formControlName="name" placeholder="e.g. John Doe"
                         [class.is-invalid]="isInvalid('name')">
                  @if (isInvalid('name')) {
                    <div class="invalid-feedback">Full name is required.</div>
                  }
                </div>

                <div class="col-md-6">
                  <label class="rc-form-label">Email Address <span class="text-danger">*</span></label>
                  <input type="email" class="form-control" formControlName="email" placeholder="user@example.com"
                         [class.is-invalid]="isInvalid('email')">
                  @if (isInvalid('email')) {
                    <div class="invalid-feedback">
                      @if (form.get('email')?.errors?.['required']) { Email is required. }
                      @else { Enter a valid email address. }
                    </div>
                  }
                </div>

                <div class="col-md-6">
                  <label class="rc-form-label">Phone Number</label>
                  <input type="tel" class="form-control" formControlName="phone" placeholder="555-1234">
                </div>

                @if (!isEdit) {
                  <div class="col-12">
                    <label class="rc-form-label">Password <span class="text-danger">*</span></label>
                    <div class="input-group">
                      <input [type]="showPwd() ? 'text' : 'password'" class="form-control"
                             formControlName="password" placeholder="Minimum 6 characters"
                             [class.is-invalid]="isInvalid('password')">
                      <button type="button" class="btn btn-outline-secondary" (click)="showPwd.set(!showPwd())">
                        <i class="bi" [class.bi-eye]="!showPwd()" [class.bi-eye-slash]="showPwd()"></i>
                      </button>
                    </div>
                    @if (isInvalid('password')) {
                      <div class="invalid-feedback d-block">
                        @if (form.get('password')?.errors?.['required']) { Password is required. }
                        @else if (form.get('password')?.errors?.['minlength']) { Minimum 6 characters required. }
                      </div>
                    }
                  </div>
                }

                <div class="col-12">
                  <label class="rc-form-label">Role <span class="text-danger">*</span></label>
                  <select class="form-select" formControlName="roleId" [class.is-invalid]="isInvalid('roleId')">
                    <option value="">— Select Role —</option>
                    @for (role of roles; track role.roleId) {
                      <option [value]="role.roleId">{{ role.roleName }}</option>
                    }
                  </select>
                  @if (isInvalid('roleId')) {
                    <div class="invalid-feedback">Please select a role.</div>
                  }
                </div>
              </div>

              <div class="d-flex gap-2 mt-4">
                <button type="submit" class="btn btn-primary px-4" [disabled]="submitting()">
                  @if (submitting()) { <span class="spinner-border spinner-border-sm me-1"></span> }
                  {{ isEdit ? 'Update User' : 'Create User' }}
                </button>
                <a routerLink="/admin/users" class="btn btn-outline-secondary">Cancel</a>
              </div>
            </form>
          }
        </div>
      </div>

      <div class="col-lg-5">
        <div class="rc-card p-4">
          <h6 class="fw-bold mb-3">Role Permissions Guide</h6>
          @for (role of roles; track role.roleId) {
            <div class="d-flex align-items-center gap-2 mb-2">
              <span class="badge bg-light text-dark border" style="min-width:130px;font-size:.75rem;">{{ role.roleName }}</span>
              <span style="font-size:.8rem;color:#64748b;">{{ getRoleDescription(role.roleName) }}</span>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class UserFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private userSvc = inject(UserService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  roles = ROLE_OPTIONS;
  isEdit = false;
  userId: number | null = null;

  loadingUser = signal(false);
  submitting = signal(false);
  showPwd = signal(false);
  toast = signal<{ msg: string; type: 'success' | 'error' } | null>(null);

  form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    password: ['', [Validators.minLength(6)]],
    roleId: ['', Validators.required]
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.userId = +id;
      this.form.get('password')?.clearValidators();
      this.form.get('password')?.updateValueAndValidity();
      this.loadUser(this.userId);
    } else {
      this.form.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
      this.form.get('password')?.updateValueAndValidity();
    }
  }

  private loadUser(id: number): void {
    this.loadingUser.set(true);
    this.userSvc.getUserById(id).subscribe({
      next: res => {
        const u = res.data;
        const roleId = ROLE_OPTIONS.find(r => r.roleName === u.roleName)?.roleId ?? '';
        this.form.patchValue({ name: u.name, email: u.email, phone: u.phone, roleId: String(roleId) });
        this.loadingUser.set(false);
      },
      error: () => { this.loadingUser.set(false); this.router.navigate(['/admin/users']); }
    });
  }

  isInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.invalid && ctrl?.touched);
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting.set(true);

    const v = this.form.value;
    const obs = this.isEdit
      ? this.userSvc.updateUser(this.userId!, { name: v.name!, email: v.email!, phone: v.phone || undefined, roleId: +v.roleId! })
      : this.userSvc.createUser({ name: v.name!, email: v.email!, phone: v.phone || undefined, password: v.password!, roleId: +v.roleId! });

    obs.subscribe({
      next: res => {
        this.submitting.set(false);
        if (res.success) {
          this.showToast(`User ${this.isEdit ? 'updated' : 'created'} successfully!`, 'success');
          setTimeout(() => this.router.navigate(['/admin/users']), 1200);
        } else {
          this.showToast(res.message, 'error');
        }
      },
      error: err => {
        this.submitting.set(false);
        this.showToast(err?.error?.message || 'Operation failed.', 'error');
      }
    });
  }

  getRoleDescription(role: string): string {
    const map: Record<string, string> = {
      ADMIN: 'Full system access',
      FRONT_DESK: 'Patient registration',
      DOCTOR: 'Create encounters',
      MEDICAL_CODER: 'Charge entry',
      BILLER: 'Claims management',
      PAYMENT_POSTER: 'Process payments',
      DENIAL_ANALYST: 'Verify denials'
    };
    return map[role] ?? '';
  }

  private showToast(msg: string, type: 'success' | 'error'): void {
    this.toast.set({ msg, type });
    setTimeout(() => this.toast.set(null), 3500);
  }
}
