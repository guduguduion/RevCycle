import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PatientService } from '../../../core/services/patient.service';
import { PatientInsuranceResponse } from '../../../core/models/patient.model';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page-header d-flex align-items-end justify-content-between">
      <div>
        <h4><i class="bi bi-person-vcard me-2 text-primary"></i>Patients</h4>
        <p>Registered patients and their insurance information</p>
      </div>
      <a routerLink="/patients/new" class="btn btn-primary">
        <i class="bi bi-person-plus me-1"></i>Register Patient
      </a>
    </div>

    @if (toast()) {
      <div class="alert alert-fixed" [class.alert-success]="toast()!.type==='success'" [class.alert-danger]="toast()!.type==='error'">
        {{ toast()!.msg }}
      </div>
    }

    <div class="rc-card">
      <div class="p-3 border-bottom d-flex align-items-center gap-3">
        <div class="input-group" style="max-width:320px;">
          <span class="input-group-text bg-white"><i class="bi bi-search text-muted"></i></span>
          <input type="text" class="form-control border-start-0" placeholder="Search by name, phone, payer..."
                 [(ngModel)]="searchTerm" (ngModelChange)="filter()">
        </div>
        <select class="form-select" style="max-width:180px;" [(ngModel)]="statusFilter" (ngModelChange)="filter()">
          <option value="">All Status</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="INACTIVE">INACTIVE</option>
        </select>
        <span class="text-muted ms-auto" style="font-size:.85rem;">{{ filtered().length }} patients</span>
      </div>

      @if (loading()) {
        <div class="loading-overlay"><div class="spinner-border text-primary"></div></div>
      } @else {
        <div class="table-responsive">
          <table class="table rc-table mb-0">
            <thead>
              <tr>
                <th>#</th><th>Patient</th><th>DOB</th><th>Gender</th>
                <th>Phone</th><th>Payer</th><th>Policy No.</th>
                <th>Eligibility</th><th>Visited</th><th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @if (filtered().length === 0) {
                <tr><td colspan="10" class="text-center py-4 text-muted">No patients found.</td></tr>
              }
              @for (p of filtered(); track p.patientId; let i = $index) {
                <tr>
                  <td class="text-muted" style="font-size:.8rem;">{{ i + 1 }}</td>
                  <td>
                    <div class="fw-semibold">{{ p.name }}</div>
                    <div style="font-size:.75rem;color:#64748b;">{{ p.email || '—' }}</div>
                  </td>
                  <td>{{ p.dob | date:'MM/dd/yyyy' }}</td>
                  <td>{{ p.gender }}</td>
                  <td>{{ p.phone }}</td>
                  <td>{{ p.payerName }}</td>
                  <td><code style="font-size:.8rem;">{{ p.policyNumber }}</code></td>
                  <td>
                    <span class="badge rounded-pill"
                          [class.bg-success]="p.eligibilityStatus==='ACTIVE'"
                          [class.bg-danger]="p.eligibilityStatus==='INACTIVE'">
                      {{ p.eligibilityStatus }}
                    </span>
                  </td>
                  <td>
                    <span class="badge" [class.bg-success-subtle]="p.visitedDoctor" [class.text-success]="p.visitedDoctor"
                          [class.bg-secondary-subtle]="!p.visitedDoctor" [class.text-secondary]="!p.visitedDoctor">
                      {{ p.visitedDoctor ? 'Yes' : 'No' }}
                    </span>
                  </td>
                  <td class="text-end">
                    <a [routerLink]="['/patients', p.patientId, 'edit']" class="btn btn-sm btn-outline-primary me-1">
                      <i class="bi bi-pencil"></i>
                    </a>
                    <button class="btn btn-sm btn-outline-danger" (click)="confirmDelete(p)"
                            [disabled]="deletingId() === p.patientId">
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Delete Confirmation Modal -->
    <div class="modal fade" id="deleteModal" tabindex="-1">
      <div class="modal-dialog modal-sm">
        <div class="modal-content">
          <div class="modal-header border-0">
            <h6 class="modal-title fw-bold">Delete Patient?</h6>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body py-0">
            <p class="text-muted" style="font-size:.875rem;">
              Are you sure you want to delete <strong>{{ toDelete()?.name }}</strong>? This cannot be undone.
            </p>
          </div>
          <div class="modal-footer border-0 pt-0">
            <button class="btn btn-sm btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
            <button class="btn btn-sm btn-danger" (click)="deletePatient()" data-bs-dismiss="modal">Delete</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PatientListComponent implements OnInit {
  private patSvc = inject(PatientService);

  loading = this.patSvc.loading;
  patients = this.patSvc.patients;

  searchTerm = '';
  statusFilter = '';
  filtered = signal<PatientInsuranceResponse[]>([]);
  toDelete = signal<PatientInsuranceResponse | null>(null);
  deletingId = signal<number | null>(null);
  toast = signal<{ msg: string; type: 'success' | 'error' } | null>(null);

  ngOnInit(): void {
    this.patSvc.loadPatients().subscribe(() => this.filter());
  }

  filter(): void {
    const term = this.searchTerm.toLowerCase();
    this.filtered.set(
      this.patients().filter(p =>
        (!term || p.name.toLowerCase().includes(term) || p.phone.includes(term) || p.payerName.toLowerCase().includes(term)) &&
        (!this.statusFilter || p.eligibilityStatus === this.statusFilter)
      )
    );
  }

  confirmDelete(p: PatientInsuranceResponse): void {
    this.toDelete.set(p);
    (window as any).bootstrap?.Modal.getOrCreateInstance(document.getElementById('deleteModal')!).show();
  }

  deletePatient(): void {
    const p = this.toDelete();
    if (!p) return;
    this.deletingId.set(p.patientId);
    this.patSvc.deletePatient(p.patientId).subscribe({
      next: () => {
        this.deletingId.set(null);
        this.filter();
        this.showToast('Patient deleted successfully.', 'success');
      },
      error: () => { this.deletingId.set(null); this.showToast('Delete failed.', 'error'); }
    });
  }

  private showToast(msg: string, type: 'success' | 'error'): void {
    this.toast.set({ msg, type });
    setTimeout(() => this.toast.set(null), 3500);
  }
}
