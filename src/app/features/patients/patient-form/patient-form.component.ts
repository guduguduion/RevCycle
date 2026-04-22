import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PatientService } from '../../../core/services/patient.service';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-header">
      <h4><i class="bi bi-person-vcard me-2 text-primary"></i>{{ isEdit ? 'Edit Patient' : 'Register Patient' }}</h4>
      <p>{{ isEdit ? 'Update patient and insurance information' : 'Register a new patient with insurance details' }}</p>
    </div>

    @if (toast()) {
      <div class="alert alert-fixed" [class.alert-success]="toast()!.type==='success'" [class.alert-danger]="toast()!.type==='error'">
        {{ toast()!.msg }}
      </div>
    }

    @if (loadingPatient()) {
      <div class="loading-overlay"><div class="spinner-border text-primary"></div></div>
    } @else {
      <form [formGroup]="form" (ngSubmit)="submit()">
        <div class="row g-3">
          <!-- Patient Info -->
          <div class="col-lg-7">
            <div class="rc-card p-4 mb-3">
              <h6 class="fw-bold mb-3 text-uppercase text-muted" style="font-size:.75rem;letter-spacing:.5px;">
                <i class="bi bi-person me-1"></i>Patient Information
              </h6>
              <div class="row g-3">
                <div class="col-12">
                  <label class="rc-form-label">Full Name <span class="text-danger">*</span></label>
                  <input type="text" class="form-control" formControlName="name" placeholder="e.g. John Smith"
                         [class.is-invalid]="isInvalid('name')">
                  @if (isInvalid('name')) {
                    <div class="invalid-feedback">Full name is required.</div>
                  }
                </div>

                <div class="col-md-6">
                  <label class="rc-form-label">Date of Birth <span class="text-danger">*</span></label>
                  <input type="date" class="form-control" formControlName="dob"
                         [class.is-invalid]="isInvalid('dob')">
                  @if (isInvalid('dob')) {
                    <div class="invalid-feedback">Date of birth is required.</div>
                  }
                </div>

                <div class="col-md-6">
                  <label class="rc-form-label">Gender <span class="text-danger">*</span></label>
                  <select class="form-select" formControlName="gender" [class.is-invalid]="isInvalid('gender')">
                    <option value="">— Select —</option>
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                    <option value="O">Other</option>
                  </select>
                  @if (isInvalid('gender')) {
                    <div class="invalid-feedback">Gender is required.</div>
                  }
                </div>

                <div class="col-md-6">
                  <label class="rc-form-label">Phone <span class="text-danger">*</span></label>
                  <input type="tel" class="form-control" formControlName="phone" placeholder="555-1234"
                         [class.is-invalid]="isInvalid('phone')">
                  @if (isInvalid('phone')) {
                    <div class="invalid-feedback">Phone number is required.</div>
                  }
                </div>

                <div class="col-md-6">
                  <label class="rc-form-label">Email</label>
                  <input type="email" class="form-control" formControlName="email" placeholder="patient@example.com"
                         [class.is-invalid]="isInvalid('email')">
                  @if (isInvalid('email')) {
                    <div class="invalid-feedback">Enter a valid email.</div>
                  }
                </div>

                <div class="col-12">
                  <label class="rc-form-label">Address</label>
                  <textarea class="form-control" formControlName="address" rows="2"
                            placeholder="123 Main St, City, State ZIP"></textarea>
                </div>
              </div>
            </div>

            <!-- Insurance Info -->
            <div class="rc-card p-4">
              <h6 class="fw-bold mb-3 text-uppercase text-muted" style="font-size:.75rem;letter-spacing:.5px;">
                <i class="bi bi-shield me-1"></i>Insurance Information
              </h6>
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="rc-form-label">Payer Name <span class="text-danger">*</span></label>
                  <input type="text" class="form-control" formControlName="payerName"
                         placeholder="e.g. BlueCross BlueShield"
                         [class.is-invalid]="isInvalid('payerName')">
                  @if (isInvalid('payerName')) {
                    <div class="invalid-feedback">Payer name is required.</div>
                  }
                </div>

                <div class="col-md-6">
                  <label class="rc-form-label">Policy Number <span class="text-danger">*</span></label>
                  <input type="text" class="form-control" formControlName="policyNumber"
                         placeholder="e.g. POL123456"
                         [class.is-invalid]="isInvalid('policyNumber')">
                  @if (isInvalid('policyNumber')) {
                    <div class="invalid-feedback">Policy number is required.</div>
                  }
                </div>

                <div class="col-12">
                  <label class="rc-form-label">Coverage Details <span class="text-danger">*</span></label>
                  <textarea class="form-control" formControlName="coverageDetails" rows="2"
                            placeholder="e.g. Full medical coverage with $500 deductible"
                            [class.is-invalid]="isInvalid('coverageDetails')"></textarea>
                  @if (isInvalid('coverageDetails')) {
                    <div class="invalid-feedback">Coverage details are required.</div>
                  }
                </div>

                <div class="col-md-6">
                  <label class="rc-form-label">Coverage Limit ($) <span class="text-danger">*</span></label>
                  <input type="number" class="form-control" formControlName="coverageLimit"
                         placeholder="e.g. 50000" min="0" step="0.01"
                         [class.is-invalid]="isInvalid('coverageLimit')">
                  @if (isInvalid('coverageLimit')) {
                    <div class="invalid-feedback">
                      @if (form.get('coverageLimit')?.errors?.['required']) { Coverage limit is required. }
                      @else { Enter a valid positive amount. }
                    </div>
                  }
                </div>

                <div class="col-md-6">
                  <label class="rc-form-label">Eligibility Status <span class="text-danger">*</span></label>
                  <select class="form-select" formControlName="eligibilityStatus"
                          [class.is-invalid]="isInvalid('eligibilityStatus')">
                    <option value="">— Select —</option>
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                  @if (isInvalid('eligibilityStatus')) {
                    <div class="invalid-feedback">Eligibility status is required.</div>
                  }
                </div>
              </div>
            </div>
          </div>

          <!-- Summary Panel -->
          <div class="col-lg-5">
            <div class="rc-card p-4 sticky-top" style="top:1rem;">
              <h6 class="fw-bold mb-3">Form Summary</h6>
              <div class="mb-2 d-flex justify-content-between">
                <span class="text-muted" style="font-size:.85rem;">Name</span>
                <span style="font-size:.85rem;">{{ form.get('name')?.value || '—' }}</span>
              </div>
              <div class="mb-2 d-flex justify-content-between">
                <span class="text-muted" style="font-size:.85rem;">DOB</span>
                <span style="font-size:.85rem;">{{ form.get('dob')?.value || '—' }}</span>
              </div>
              <div class="mb-2 d-flex justify-content-between">
                <span class="text-muted" style="font-size:.85rem;">Payer</span>
                <span style="font-size:.85rem;">{{ form.get('payerName')?.value || '—' }}</span>
              </div>
              <div class="mb-2 d-flex justify-content-between">
                <span class="text-muted" style="font-size:.85rem;">Coverage Limit</span>
                <span style="font-size:.85rem;">{{ (form.get('coverageLimit')?.value | currency) || '—' }}</span>
              </div>
              <div class="mb-4 d-flex justify-content-between">
                <span class="text-muted" style="font-size:.85rem;">Eligibility</span>
                <span class="badge" [class.bg-success]="form.get('eligibilityStatus')?.value==='ACTIVE'"
                      [class.bg-danger]="form.get('eligibilityStatus')?.value==='INACTIVE'"
                      [class.bg-secondary]="!form.get('eligibilityStatus')?.value">
                  {{ form.get('eligibilityStatus')?.value || '—' }}
                </span>
              </div>

              <div class="d-grid gap-2">
                <button type="submit" class="btn btn-primary" [disabled]="submitting()">
                  @if (submitting()) { <span class="spinner-border spinner-border-sm me-1"></span> }
                  {{ isEdit ? 'Update Patient' : 'Register Patient' }}
                </button>
                <a routerLink="/patients" class="btn btn-outline-secondary">Cancel</a>
              </div>
            </div>
          </div>
        </div>
      </form>
    }
  `
})
export class PatientFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private patSvc = inject(PatientService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  isEdit = false;
  patientId: number | null = null;
  loadingPatient = signal(false);
  submitting = signal(false);
  toast = signal<{ msg: string; type: 'success' | 'error' } | null>(null);

  form = this.fb.group({
    name: ['', Validators.required],
    dob: ['', Validators.required],
    gender: ['', Validators.required],
    phone: ['', Validators.required],
    email: ['', Validators.email],
    address: [''],
    payerName: ['', Validators.required],
    policyNumber: ['', Validators.required],
    coverageDetails: ['', Validators.required],
    coverageLimit: [null as number | null, [Validators.required, Validators.min(0)]],
    eligibilityStatus: ['', Validators.required]
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.patientId = +id;
      this.loadPatient(this.patientId);
    }
  }

  private loadPatient(id: number): void {
    this.loadingPatient.set(true);
    this.patSvc.getPatientById(id).subscribe({
      next: res => {
        const p = res.data;
        this.form.patchValue({
          name: p.name, dob: p.dob, gender: p.gender, phone: p.phone,
          email: p.email, address: p.address, payerName: p.payerName,
          policyNumber: p.policyNumber, coverageDetails: p.coverageDetails,
          coverageLimit: p.coverageLimit, eligibilityStatus: p.eligibilityStatus
        });
        this.loadingPatient.set(false);
      },
      error: () => { this.loadingPatient.set(false); this.router.navigate(['/patients']); }
    });
  }

  isInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.invalid && ctrl?.touched);
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting.set(true);
    const v = this.form.value as any;

    const obs = this.isEdit
      ? this.patSvc.updatePatient(this.patientId!, v)
      : this.patSvc.registerPatient(v);

    obs.subscribe({
      next: res => {
        this.submitting.set(false);
        if (res.success) {
          this.showToast(`Patient ${this.isEdit ? 'updated' : 'registered'} successfully!`, 'success');
          setTimeout(() => this.router.navigate(['/patients']), 1200);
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

  private showToast(msg: string, type: 'success' | 'error'): void {
    this.toast.set({ msg, type });
    setTimeout(() => this.toast.set(null), 3500);
  }
}
