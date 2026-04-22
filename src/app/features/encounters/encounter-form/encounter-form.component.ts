import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EncounterService } from '../../../core/services/encounter.service';
import { PatientInsuranceResponse } from '../../../core/models/patient.model';

@Component({
  selector: 'app-encounter-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-header">
      <h4><i class="bi bi-clipboard2-plus me-2 text-primary"></i>New Encounter</h4>
      <p>Create a clinical encounter for a patient visit</p>
    </div>

    @if (toast()) {
      <div class="alert alert-fixed" [class.alert-success]="toast()!.type==='success'" [class.alert-danger]="toast()!.type==='error'">
        {{ toast()!.msg }}
      </div>
    }

    <div class="row">
      <div class="col-lg-7">
        <div class="rc-card p-4">
          @if (loadingPatients()) {
            <div class="loading-overlay"><div class="spinner-border text-primary"></div></div>
          } @else {
            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="mb-3">
                <label class="rc-form-label">Patient <span class="text-danger">*</span></label>
                <select class="form-select" formControlName="patientId" [class.is-invalid]="isInvalid('patientId')">
                  <option value="">— Select Patient —</option>
                  @for (p of patients(); track p.patientId) {
                    <option [value]="p.patientId">{{ p.name }} — {{ p.phone }}</option>
                  }
                </select>
                @if (isInvalid('patientId')) {
                  <div class="invalid-feedback">Please select a patient.</div>
                }
                @if (patients().length === 0) {
                  <div class="text-warning mt-1" style="font-size:.8rem;">
                    <i class="bi bi-exclamation-triangle me-1"></i>
                    No available patients. All patients may have already been assigned encounters.
                  </div>
                }
              </div>

              <div class="mb-3">
                <label class="rc-form-label">Service Date <span class="text-danger">*</span></label>
                <input type="date" class="form-control" formControlName="serviceDate"
                       [class.is-invalid]="isInvalid('serviceDate')">
                @if (isInvalid('serviceDate')) {
                  <div class="invalid-feedback">Service date is required.</div>
                }
              </div>

              <div class="mb-4">
                <label class="rc-form-label">Diagnosis Notes</label>
                <textarea class="form-control" formControlName="diagnosisNotes" rows="4"
                          placeholder="Enter clinical diagnosis notes, symptoms, observations..."></textarea>
                <div class="text-muted mt-1" style="font-size:.75rem;">
                  Note: Diagnosis notes are immutable after creation.
                </div>
              </div>

              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-primary px-4" [disabled]="submitting()">
                  @if (submitting()) { <span class="spinner-border spinner-border-sm me-1"></span> }
                  Create Encounter
                </button>
                <a routerLink="/encounters" class="btn btn-outline-secondary">Cancel</a>
              </div>
            </form>
          }
        </div>
      </div>

      <div class="col-lg-5">
        <div class="rc-card p-4">
          <h6 class="fw-bold mb-3">Selected Patient Info</h6>
          @if (selectedPatient()) {
            <div class="p-3 bg-light rounded">
              <div class="d-flex align-items-center gap-2 mb-3">
                <div class="rounded-circle bg-primary d-flex align-items-center justify-content-center text-white fw-bold"
                     style="width:40px;height:40px;flex-shrink:0;">
                  {{ selectedPatient()!.name.charAt(0) }}
                </div>
                <div>
                  <div class="fw-semibold">{{ selectedPatient()!.name }}</div>
                  <div style="font-size:.8rem;color:#64748b;">{{ selectedPatient()!.email }}</div>
                </div>
              </div>
              <div class="row g-2" style="font-size:.85rem;">
                <div class="col-6"><span class="text-muted">DOB:</span> {{ selectedPatient()!.dob }}</div>
                <div class="col-6"><span class="text-muted">Gender:</span> {{ selectedPatient()!.gender }}</div>
                <div class="col-6"><span class="text-muted">Phone:</span> {{ selectedPatient()!.phone }}</div>
                <div class="col-6"><span class="text-muted">Payer:</span> {{ selectedPatient()!.payerName }}</div>
                <div class="col-12">
                  <span class="text-muted">Eligibility:</span>
                  <span class="badge ms-1" [class.bg-success]="selectedPatient()!.eligibilityStatus==='ACTIVE'"
                        [class.bg-danger]="selectedPatient()!.eligibilityStatus==='INACTIVE'">
                    {{ selectedPatient()!.eligibilityStatus }}
                  </span>
                </div>
              </div>
            </div>
          } @else {
            <div class="text-center text-muted py-4">
              <i class="bi bi-person-circle fs-2 d-block mb-2"></i>
              Select a patient to view details
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class EncounterFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private encSvc = inject(EncounterService);
  private router = inject(Router);

  loadingPatients = signal(false);
  submitting = signal(false);
  patients = signal<PatientInsuranceResponse[]>([]);
  selectedPatient = signal<PatientInsuranceResponse | null>(null);
  toast = signal<{ msg: string; type: 'success' | 'error' } | null>(null);

  form = this.fb.group({
    patientId: ['', Validators.required],
    serviceDate: ['', Validators.required],
    diagnosisNotes: ['']
  });

  ngOnInit(): void {
    this.loadingPatients.set(true);
    this.encSvc.getPatientsForSelection().subscribe({
      next: res => { this.patients.set(res.data ?? []); this.loadingPatients.set(false); },
      error: () => this.loadingPatients.set(false)
    });

    this.form.get('patientId')?.valueChanges.subscribe(id => {
      if (id) {
        this.selectedPatient.set(this.patients().find(p => p.patientId === +id) ?? null);
      } else {
        this.selectedPatient.set(null);
      }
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

    this.encSvc.createEncounter({
      patientId: +v.patientId!,
      serviceDate: v.serviceDate!,
      diagnosisNotes: v.diagnosisNotes || undefined
    }).subscribe({
      next: res => {
        this.submitting.set(false);
        if (res.success) {
          this.showToast('Encounter created successfully!', 'success');
          setTimeout(() => this.router.navigate(['/encounters']), 1200);
        } else {
          this.showToast(res.message, 'error');
        }
      },
      error: err => {
        this.submitting.set(false);
        this.showToast(err?.error?.message || 'Failed to create encounter.', 'error');
      }
    });
  }

  private showToast(msg: string, type: 'success' | 'error'): void {
    this.toast.set({ msg, type });
    setTimeout(() => this.toast.set(null), 3500);
  }
}
