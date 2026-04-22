import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center" style="background:linear-gradient(135deg,#1e2a4a 0%,#2d3a6e 100%);">
      <div class="w-100" style="max-width:420px;padding:1rem;">
        <div class="text-center mb-4">
          <div class="d-inline-flex align-items-center justify-content-center rounded-3 bg-primary mb-3"
               style="width:56px;height:56px;">
            <i class="bi bi-activity text-white fs-3"></i>
          </div>
          <h3 class="text-white fw-bold mb-1">RevCycle</h3>
          <p class="text-white-50 mb-0" style="font-size:.9rem;">Revenue Cycle Management System</p>
        </div>

        <div class="card border-0 shadow-lg" style="border-radius:16px;">
          <div class="card-body p-4">
            <h5 class="fw-bold mb-1">Sign in to your account</h5>
            <p class="text-muted mb-4" style="font-size:.85rem;">Enter your credentials to continue</p>

            @if (errorMsg()) {
              <div class="alert alert-danger d-flex align-items-center gap-2 py-2" style="font-size:.875rem;">
                <i class="bi bi-exclamation-triangle-fill"></i>
                {{ errorMsg() }}
              </div>
            }

            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="mb-3">
                <label class="rc-form-label">Email Address</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0">
                    <i class="bi bi-envelope text-muted"></i>
                  </span>
                  <input type="email" class="form-control border-start-0 ps-0"
                         formControlName="email"
                         placeholder="you@example.com"
                         [class.is-invalid]="isInvalid('email')">
                </div>
                @if (isInvalid('email')) {
                  <div class="invalid-feedback d-block" style="font-size:.8rem;">
                    @if (form.get('email')?.errors?.['required']) { Email is required. }
                    @else if (form.get('email')?.errors?.['email']) { Please enter a valid email address. }
                  </div>
                }
              </div>

              <div class="mb-4">
                <label class="rc-form-label">Password</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0">
                    <i class="bi bi-lock text-muted"></i>
                  </span>
                  <input [type]="showPwd() ? 'text' : 'password'"
                         class="form-control border-start-0 border-end-0 ps-0"
                         formControlName="password"
                         placeholder="Enter your password"
                         [class.is-invalid]="isInvalid('password')">
                  <button type="button" class="input-group-text bg-light border-start-0"
                          (click)="showPwd.set(!showPwd())">
                    <i class="bi" [class.bi-eye]="!showPwd()" [class.bi-eye-slash]="showPwd()"></i>
                  </button>
                </div>
                @if (isInvalid('password')) {
                  <div class="invalid-feedback d-block" style="font-size:.8rem;">
                    Password is required.
                  </div>
                }
              </div>

              <button type="submit" class="btn btn-primary w-100 py-2 fw-semibold"
                      [disabled]="loading()">
                @if (loading()) {
                  <span class="spinner-border spinner-border-sm me-2"></span>Signing in...
                } @else {
                  <i class="bi bi-box-arrow-in-right me-2"></i>Sign In
                }
              </button>
            </form>
          </div>
        </div>

        <p class="text-center text-white-50 mt-3" style="font-size:.8rem;">
          &copy; 2024 RevCycle. All rights reserved.
        </p>
      </div>
    </div>
  `
})
export class LoginComponent {
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  loading = signal(false);
  errorMsg = signal('');
  showPwd = signal(false);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  isInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.invalid && ctrl?.touched);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMsg.set('');

    this.auth.login(this.form.value as any).subscribe({
      next: res => {
        this.loading.set(false);
        if (res.success) {
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMsg.set(res.message || 'Login failed. Please try again.');
        }
      },
      error: err => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.message || 'Invalid email or password.');
      }
    });
  }
}
