import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ClaimService } from '../../../core/services/claim.service';
import { UserService } from '../../../core/services/user.service';
import { EncounterResponse } from '../../../core/models/encounter.model';
import { Payer } from '../../../core/models/patient.model';

@Component({
  selector: 'app-claim-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page-header">
      <h4><i class="bi bi-file-earmark-plus me-2 text-primary"></i>Create Claim</h4>
      <p>Submit an insurance claim for a charged encounter</p>
    </div>

    @if (toast()) {
      <div class="alert alert-fixed" [class.alert-success]="toast()!.type==='success'" [class.alert-danger]="toast()!.type==='error'">
        {{ toast()!.msg }}
      </div>
    }

    <div class="row">
      <div class="col-lg-7">
        <div class="rc-card p-4">
          @if (loadingData()) {
            <div class="loading-overlay"><div class="spinner-border text-primary"></div></div>
          } @else {
            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="mb-3">
                <label class="rc-form-label">Encounter <span class="text-danger">*</span></label>
                <select class="form-select" formControlName="encounterId" [class.is-invalid]="isInvalid('encounterId')"
                        (change)="onEncounterChange()">
                  <option value="">— Select Charged Encounter —</option>
                  @for (enc of encounters(); track enc.encounterId) {
                    <option [value]="enc.encounterId">
                      {{ enc.patientName }} — {{ enc.serviceDate | date:'MMM d, yyyy' }}
                    </option>
                  }
                </select>
                @if (isInvalid('encounterId')) {
                  <div class="invalid-feedback">Please select an encounter.</div>
                }
                @if (encounters().length === 0) {
                  <div class="mt-1 text-warning" style="font-size:.8rem;">
                    <i class="bi bi-exclamation-triangle me-1"></i>
                    No charged encounters available. Please add charges to encounters first.
                  </div>
                }
              </div>

              <div class="mb-4">
                <label class="rc-form-label">Payer <span class="text-danger">*</span></label>
                <select class="form-select" formControlName="payerId" [class.is-invalid]="isInvalid('payerId')">
                  <option value="">— Select Payer —</option>
                  @for (p of payers(); track p.payerId) {
                    <option [value]="p.payerId">{{ p.payerName }}</option>
                  }
                </select>
                @if (isInvalid('payerId')) {
                  <div class="invalid-feedback">Please select a payer.</div>
                }
              </div>

              @if (selectedEncounter()) {
                <div class="p-3 bg-light rounded mb-4">
                  <h6 class="fw-bold mb-2" style="font-size:.85rem;">Encounter Summary</h6>
                  <div class="row g-2" style="font-size:.85rem;">
                    <div class="col-6"><span class="text-muted">Patient:</span> {{ selectedEncounter()!.patientName }}</div>
                    <div class="col-6"><span class="text-muted">Doctor:</span> {{ selectedEncounter()!.doctorName || 'N/A' }}</div>
                    <div class="col-6"><span class="text-muted">Service Date:</span> {{ selectedEncounter()!.serviceDate | date:'mediumDate' }}</div>
                    <div class="col-6">
                      <span class="text-muted">Charged:</span>
                      <span class="badge bg-success ms-1">Yes</span>
                    </div>
                  </div>
                </div>
              }

              <div class="alert alert-info d-flex gap-2" style="font-size:.85rem;">
                <i class="bi bi-info-circle-fill mt-1"></i>
                <div>
                  After creating the claim (DRAFT status), use the <strong>Scrub</strong> button on the claim list to validate
                  and get an instant APPROVED or DENIED decision.
                </div>
              </div>

              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-primary px-4" [disabled]="submitting()">
                  @if (submitting()) { <span class="spinner-border spinner-border-sm me-1"></span> }
                  Create Claim
                </button>
                <a routerLink="/claims" class="btn btn-outline-secondary">Cancel</a>
              </div>
            </form>
          }
        </div>
      </div>

      <div class="col-lg-5">
        <div class="rc-card p-4">
          <h6 class="fw-bold mb-3">Claim Workflow</h6>
          <div class="d-flex flex-column gap-3">
            @for (step of workflow; track step.label; let i = $index) {
              <div class="d-flex gap-3">
                <div class="rounded-circle d-flex align-items-center justify-content-center fw-bold text-white flex-shrink-0"
                     style="width:32px;height:32px;font-size:.8rem;" [style.background]="step.color">
                  {{ i + 1 }}
                </div>
                <div>
                  <div class="fw-semibold" style="font-size:.875rem;">{{ step.label }}</div>
                  <div style="font-size:.8rem;color:#64748b;">{{ step.desc }}</div>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `
})
export class ClaimFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private claimSvc = inject(ClaimService);
  private userSvc = inject(UserService);
  private router = inject(Router);

  loadingData = signal(false);
  submitting = signal(false);
  encounters = signal<EncounterResponse[]>([]);
  payers = signal<Payer[]>([]);
  selectedEncounter = signal<EncounterResponse | null>(null);
  toast = signal<{ msg: string; type: 'success' | 'error' } | null>(null);

  form = this.fb.group({
    encounterId: ['', Validators.required],
    payerId: ['', Validators.required]
  });

  workflow = [
    { label: 'Create Claim', desc: 'Draft claim linked to encounter & payer', color: '#94a3b8' },
    { label: 'Scrub Claim', desc: 'Automated validation of 5 business rules', color: '#f59e0b' },
    { label: 'Approved / Denied', desc: 'Instant decision with reason codes', color: '#10b981' },
    { label: 'Process Payment', desc: 'Post payment for approved claims', color: '#3b82f6' }
  ];

  ngOnInit(): void {
    this.loadingData.set(true);
    let loaded = 0;
    const done = () => { if (++loaded === 2) this.loadingData.set(false); };

    this.claimSvc.getEncountersForClaim().subscribe({ next: res => { this.encounters.set(res.data ?? []); done(); }, error: done });
    this.userSvc.getPayers().subscribe({ next: res => { this.payers.set(res.data ?? []); done(); }, error: done });
  }

  onEncounterChange(): void {
    const id = this.form.get('encounterId')?.value;
    this.selectedEncounter.set(id ? (this.encounters().find(e => e.encounterId === +id) ?? null) : null);
  }

  isInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.invalid && ctrl?.touched);
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting.set(true);
    const v = this.form.value;

    this.claimSvc.createClaim({ encounterId: +v.encounterId!, payerId: +v.payerId! }).subscribe({
      next: res => {
        this.submitting.set(false);
        if (res.success) {
          this.showToast('Claim created successfully!', 'success');
          setTimeout(() => this.router.navigate(['/claims']), 1200);
        } else {
          this.showToast(res.message, 'error');
        }
      },
      error: err => {
        this.submitting.set(false);
        this.showToast(err?.error?.message || 'Failed to create claim.', 'error');
      }
    });
  }

  private showToast(msg: string, type: 'success' | 'error'): void {
    this.toast.set({ msg, type });
    setTimeout(() => this.toast.set(null), 3500);
  }
}
