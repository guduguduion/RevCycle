import { Component, inject, signal, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { ChargeService } from '../../../core/services/charge.service';
import { IcdMaster, CptMaster } from '../../../core/models/charge.model';

@Component({
  selector: 'app-charge-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()">
      <!-- ICD Code Search -->
      <div class="mb-3">
        <label class="rc-form-label">ICD Code <span class="text-danger">*</span></label>
        <div class="position-relative">
          <input type="text" class="form-control" placeholder="Search ICD code or description..."
                 [value]="icdSearch"
                 (input)="onIcdSearch($any($event.target).value)"
                 [class.is-invalid]="isInvalid('icdCode')">
          @if (icdResults().length > 0) {
            <div class="position-absolute w-100 bg-white border rounded shadow-sm z-3" style="top:100%;max-height:200px;overflow-y:auto;">
              @for (icd of icdResults(); track icd.icdCode) {
                <div class="px-3 py-2 cursor-pointer hover-bg" (click)="selectIcd(icd)"
                     style="cursor:pointer;font-size:.85rem;" [style.background]="'white'"
                     (mouseenter)="$event.target && ($any($event.target).style.background='#f1f5f9')"
                     (mouseleave)="$event.target && ($any($event.target).style.background='white')">
                  <span class="fw-semibold text-primary">{{ icd.icdCode }}</span>
                  <span class="text-muted ms-2">{{ icd.description }}</span>
                </div>
              }
            </div>
          }
        </div>
        @if (selectedIcd()) {
          <div class="mt-1 p-2 bg-success-subtle rounded d-flex align-items-center gap-2" style="font-size:.8rem;">
            <i class="bi bi-check-circle-fill text-success"></i>
            <code>{{ selectedIcd()!.icdCode }}</code> — {{ selectedIcd()!.description }}
          </div>
        }
        @if (isInvalid('icdCode')) {
          <div class="invalid-feedback d-block">Please select an ICD code.</div>
        }
      </div>

      <!-- CPT Code Search -->
      <div class="mb-3">
        <label class="rc-form-label">CPT Code <span class="text-danger">*</span></label>
        <div class="position-relative">
          <input type="text" class="form-control" placeholder="Search CPT code or description..."
                 [value]="cptSearch"
                 (input)="onCptSearch($any($event.target).value)"
                 [class.is-invalid]="isInvalid('cptCode')">
          @if (cptResults().length > 0) {
            <div class="position-absolute w-100 bg-white border rounded shadow-sm z-3" style="top:100%;max-height:200px;overflow-y:auto;">
              @for (cpt of cptResults(); track cpt.cptCode) {
                <div class="px-3 py-2" (click)="selectCpt(cpt)"
                     style="cursor:pointer;font-size:.85rem;"
                     (mouseenter)="$event.target && ($any($event.target).style.background='#f1f5f9')"
                     (mouseleave)="$event.target && ($any($event.target).style.background='white')">
                  <span class="fw-semibold text-primary">{{ cpt.cptCode }}</span>
                  <span class="text-muted ms-2">{{ cpt.description }}</span>
                  <span class="float-end text-success fw-semibold">{{ cpt.defaultCharge | currency }}</span>
                </div>
              }
            </div>
          }
        </div>
        @if (selectedCpt()) {
          <div class="mt-1 p-2 bg-success-subtle rounded d-flex align-items-center gap-2" style="font-size:.8rem;">
            <i class="bi bi-check-circle-fill text-success"></i>
            <code>{{ selectedCpt()!.cptCode }}</code> — {{ selectedCpt()!.description }}
            <span class="ms-auto text-success fw-semibold">{{ selectedCpt()!.defaultCharge | currency }}/unit</span>
          </div>
        }
        @if (isInvalid('cptCode')) {
          <div class="invalid-feedback d-block">Please select a CPT code.</div>
        }
      </div>

      <!-- Units -->
      <div class="mb-4">
        <label class="rc-form-label">Units <span class="text-danger">*</span></label>
        <input type="number" class="form-control" formControlName="units" min="1" step="1" placeholder="1"
               [class.is-invalid]="isInvalid('units')">
        @if (isInvalid('units')) {
          <div class="invalid-feedback">
            @if (form.get('units')?.errors?.['required']) { Units is required. }
            @else { Minimum 1 unit required. }
          </div>
        }
        @if (selectedCpt() && form.get('units')?.value) {
          <div class="text-muted mt-1" style="font-size:.8rem;">
            Estimated: {{ (selectedCpt()!.defaultCharge * form.get('units')!.value!) | currency }}
          </div>
        }
      </div>

      <button type="submit" class="btn btn-primary w-100" [disabled]="submitting()">
        @if (submitting()) { <span class="spinner-border spinner-border-sm me-1"></span> }
        <i class="bi bi-plus-circle me-1"></i>Add Charge
      </button>
    </form>
  `
})
export class ChargeFormComponent {
  @Input() encounterId!: string;
  @Output() charged = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private chargeSvc = inject(ChargeService);

  form = this.fb.group({
    icdCode: ['', Validators.required],
    cptCode: ['', Validators.required],
    units: [1, [Validators.required, Validators.min(1)]]
  });

  icdSearch = '';
  cptSearch = '';
  icdResults = signal<IcdMaster[]>([]);
  cptResults = signal<CptMaster[]>([]);
  selectedIcd = signal<IcdMaster | null>(null);
  selectedCpt = signal<CptMaster | null>(null);
  submitting = signal(false);

  onIcdSearch(term: string): void {
    this.icdSearch = term;
    if (term.length < 2) { this.icdResults.set([]); return; }
    this.chargeSvc.searchIcd(term).subscribe(res => this.icdResults.set(res.data?.slice(0, 10) ?? []));
  }

  onCptSearch(term: string): void {
    this.cptSearch = term;
    if (term.length < 2) { this.cptResults.set([]); return; }
    this.chargeSvc.searchCpt(term).subscribe(res => this.cptResults.set(res.data?.slice(0, 10) ?? []));
  }

  selectIcd(icd: IcdMaster): void {
    this.selectedIcd.set(icd);
    this.icdSearch = icd.icdCode;
    this.icdResults.set([]);
    this.form.patchValue({ icdCode: icd.icdCode });
  }

  selectCpt(cpt: CptMaster): void {
    this.selectedCpt.set(cpt);
    this.cptSearch = cpt.cptCode;
    this.cptResults.set([]);
    this.form.patchValue({ cptCode: cpt.cptCode });
  }

  isInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl?.invalid && ctrl?.touched);
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting.set(true);
    const v = this.form.value;

    this.chargeSvc.addCharge({
      encounterId: +this.encounterId,
      icdCode: v.icdCode!,
      cptCode: v.cptCode!,
      units: v.units!
    }).subscribe({
      next: res => {
        this.submitting.set(false);
        if (res.success) {
          this.form.reset({ units: 1 });
          this.selectedIcd.set(null);
          this.selectedCpt.set(null);
          this.icdSearch = '';
          this.cptSearch = '';
          this.charged.emit();
        }
      },
      error: () => this.submitting.set(false)
    });
  }
}
