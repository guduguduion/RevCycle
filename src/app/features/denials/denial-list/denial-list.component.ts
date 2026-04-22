import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DenialService } from '../../../core/services/denial.service';
import { DenialResponse } from '../../../core/models/denial.model';

@Component({
  selector: 'app-denial-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header d-flex align-items-end justify-content-between">
      <div>
        <h4><i class="bi bi-x-circle me-2 text-danger"></i>Denials</h4>
        <p>Manage and verify denied insurance claims</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-secondary btn-sm" (click)="loadAll()"
                [class.btn-secondary]="showAll">
          All Denials
        </button>
        <button class="btn btn-warning btn-sm" (click)="loadOpen()"
                [class.btn-warning]="!showAll">
          Open Only
        </button>
      </div>
    </div>

    @if (toast()) {
      <div class="alert alert-fixed" [class.alert-success]="toast()!.type==='success'" [class.alert-danger]="toast()!.type==='error'">
        {{ toast()!.msg }}
      </div>
    }

    <!-- Summary Cards -->
    <div class="row g-3 mb-4">
      <div class="col-sm-6 col-md-3">
        <div class="stat-card border-start border-warning border-3">
          <div class="stat-value text-warning">{{ openCount() }}</div>
          <div class="stat-label">Open Denials</div>
        </div>
      </div>
      <div class="col-sm-6 col-md-3">
        <div class="stat-card border-start border-purple border-3" style="border-color:#8b5cf6!important;">
          <div class="stat-value" style="color:#8b5cf6;">{{ verifiedCount() }}</div>
          <div class="stat-label">Verified</div>
        </div>
      </div>
      <div class="col-sm-6 col-md-3">
        <div class="stat-card">
          <div class="stat-value">{{ denials().length }}</div>
          <div class="stat-label">Total Denials</div>
        </div>
      </div>
    </div>

    <div class="rc-card">
      <div class="p-3 border-bottom d-flex align-items-center gap-3">
        <div class="input-group" style="max-width:300px;">
          <span class="input-group-text bg-white"><i class="bi bi-search text-muted"></i></span>
          <input type="text" class="form-control border-start-0" placeholder="Search patient, claim..."
                 [(ngModel)]="searchTerm" (ngModelChange)="filter()">
        </div>
        <select class="form-select" style="max-width:180px;" [(ngModel)]="categoryFilter" (ngModelChange)="filter()">
          <option value="">All Categories</option>
          <option>AUTHORIZATION</option>
          <option>BILLING_ERROR</option>
          <option>MEDICAL_NECESSITY</option>
          <option>DUPLICATE</option>
          <option>OTHER</option>
        </select>
        <span class="text-muted ms-auto" style="font-size:.85rem;">{{ filtered().length }} denials</span>
      </div>

      @if (loading()) {
        <div class="loading-overlay"><div class="spinner-border text-primary"></div></div>
      } @else {
        <div class="table-responsive">
          <table class="table rc-table mb-0">
            <thead>
              <tr>
                <th>#</th><th>Claim No.</th><th>Patient</th><th>Denial Date</th>
                <th>Reason Code</th><th>Category</th><th>Status</th>
                <th>Verified By</th><th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @if (filtered().length === 0) {
                <tr><td colspan="9" class="text-center py-4 text-muted">No denials found.</td></tr>
              }
              @for (d of filtered(); track d.denialId; let i = $index) {
                <tr>
                  <td class="text-muted" style="font-size:.8rem;">{{ i + 1 }}</td>
                  <td><code style="font-size:.8rem;">{{ d.claimNumber }}</code></td>
                  <td>
                    <div class="fw-semibold">{{ d.patientName }}</div>
                    <div style="font-size:.75rem;color:#64748b;">{{ d.patientPhone }}</div>
                  </td>
                  <td>{{ d.denialDate | date:'MMM d, yyyy' }}</td>
                  <td><span class="badge bg-danger-subtle text-danger">{{ d.reasonCode || '—' }}</span></td>
                  <td><span class="badge bg-light text-dark border">{{ d.category || '—' }}</span></td>
                  <td>
                    <span class="badge rounded-pill"
                          [class.bg-warning]="d.status==='OPEN'"
                          [class.bg-success]="d.status==='DENIAL_VERIFIED'">
                      {{ d.status }}
                    </span>
                  </td>
                  <td style="font-size:.8rem;">{{ d.verifiedByName || '—' }}</td>
                  <td class="text-end">
                    @if (d.status === 'OPEN') {
                      <button class="btn btn-sm btn-warning me-1" (click)="openVerify(d)">
                        <i class="bi bi-shield-check me-1"></i>Verify
                      </button>
                    }
                    <button class="btn btn-sm btn-outline-secondary me-1" (click)="viewDetail(d)">
                      <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary" (click)="downloadReport(d.denialId)" title="Download Report">
                      <i class="bi bi-download"></i>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Verify Modal -->
    <div class="modal fade" id="verifyModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Verify Denial</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          @if (verifyTarget()) {
            <div class="modal-body">
              <div class="p-3 bg-light rounded mb-3" style="font-size:.85rem;">
                <div class="row g-1">
                  <div class="col-6"><span class="text-muted">Claim:</span> <code>{{ verifyTarget()!.claimNumber }}</code></div>
                  <div class="col-6"><span class="text-muted">Patient:</span> {{ verifyTarget()!.patientName }}</div>
                </div>
                @if (verifyTarget()!.scrubReasons?.length) {
                  <div class="mt-2">
                    <span class="text-muted d-block mb-1">Scrub Reasons:</span>
                    @for (r of verifyTarget()!.scrubReasons; track r) {
                      <div class="text-danger" style="font-size:.8rem;"><i class="bi bi-dot"></i>{{ r }}</div>
                    }
                  </div>
                }
              </div>

              <div class="mb-3">
                <label class="rc-form-label">Reason Code <span class="text-danger">*</span></label>
                <input type="text" class="form-control" [(ngModel)]="verifyForm.reasonCode"
                       placeholder="e.g. AUTH_MISSING, MISSING_INFO, DUPLICATE"
                       [class.is-invalid]="verifySubmitted && !verifyForm.reasonCode">
                @if (verifySubmitted && !verifyForm.reasonCode) {
                  <div class="invalid-feedback d-block">Reason code is required.</div>
                }
              </div>

              <div class="mb-3">
                <label class="rc-form-label">Category</label>
                <select class="form-select" [(ngModel)]="verifyForm.category">
                  <option value="">— Select —</option>
                  <option>AUTHORIZATION</option>
                  <option>BILLING_ERROR</option>
                  <option>MEDICAL_NECESSITY</option>
                  <option>DUPLICATE</option>
                  <option>OTHER</option>
                </select>
              </div>

              <div class="mb-3">
                <label class="rc-form-label">Detailed Reason <span class="text-danger">*</span></label>
                <textarea class="form-control" [(ngModel)]="verifyForm.detailedReason" rows="3"
                          placeholder="Provide a detailed explanation for this denial..."
                          [class.is-invalid]="verifySubmitted && !verifyForm.detailedReason"></textarea>
                @if (verifySubmitted && !verifyForm.detailedReason) {
                  <div class="invalid-feedback d-block">Detailed reason is required.</div>
                }
              </div>
            </div>
          }
          <div class="modal-footer">
            <button class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
            <button class="btn btn-success" (click)="submitVerify()" [disabled]="verifySubmitting()">
              @if (verifySubmitting()) { <span class="spinner-border spinner-border-sm me-1"></span> }
              <i class="bi bi-shield-check me-1"></i>Verify Denial
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Detail Modal -->
    <div class="modal fade" id="denialDetailModal" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Denial Detail</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          @if (selected()) {
            <div class="modal-body">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="rc-form-label">Patient Name</label><p>{{ selected()!.patientName }}</p>
                  <label class="rc-form-label">Phone</label><p>{{ selected()!.patientPhone }}</p>
                  <label class="rc-form-label">Email</label><p>{{ selected()!.patientEmail }}</p>
                  <label class="rc-form-label">Claim Number</label><p><code>{{ selected()!.claimNumber }}</code></p>
                </div>
                <div class="col-md-6">
                  <label class="rc-form-label">Denial Date</label><p>{{ selected()!.denialDate | date:'fullDate' }}</p>
                  <label class="rc-form-label">Reason Code</label><p>{{ selected()!.reasonCode || '—' }}</p>
                  <label class="rc-form-label">Category</label><p>{{ selected()!.category || '—' }}</p>
                  <label class="rc-form-label">Status</label>
                  <p><span class="badge" [class.bg-warning]="selected()!.status==='OPEN'" [class.bg-success]="selected()!.status==='DENIAL_VERIFIED'">{{ selected()!.status }}</span></p>
                </div>
                @if (selected()!.scrubReasons?.length) {
                  <div class="col-12">
                    <label class="rc-form-label">Scrub Reasons</label>
                    <ul class="list-group">
                      @for (r of selected()!.scrubReasons; track r) {
                        <li class="list-group-item text-danger py-1" style="font-size:.85rem;"><i class="bi bi-x-circle me-1"></i>{{ r }}</li>
                      }
                    </ul>
                  </div>
                }
                @if (selected()!.detailedReason) {
                  <div class="col-12">
                    <label class="rc-form-label">Detailed Reason</label>
                    <p style="white-space:pre-wrap;">{{ selected()!.detailedReason }}</p>
                  </div>
                }
                @if (selected()!.verifiedByName) {
                  <div class="col-12">
                    <label class="rc-form-label">Verified By</label>
                    <p>{{ selected()!.verifiedByName }} at {{ selected()!.verifiedAt | date:'medium' }}</p>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class DenialListComponent implements OnInit {
  private denialSvc = inject(DenialService);

  loading = this.denialSvc.loading;
  denials = this.denialSvc.denials;

  showAll = false;
  searchTerm = '';
  categoryFilter = '';
  filtered = signal<DenialResponse[]>([]);
  selected = signal<DenialResponse | null>(null);
  verifyTarget = signal<DenialResponse | null>(null);
  verifySubmitting = signal(false);
  verifySubmitted = false;
  toast = signal<{ msg: string; type: 'success' | 'error' } | null>(null);

  openCount = signal(0);
  verifiedCount = signal(0);

  verifyForm = { reasonCode: '', category: '', detailedReason: '' };

  ngOnInit(): void { this.loadOpen(); }

  loadOpen(): void {
    this.showAll = false;
    this.denialSvc.loadOpenDenials().subscribe(() => { this.filter(); this.calcCounts(); });
  }

  loadAll(): void {
    this.showAll = true;
    this.denialSvc.loadAllDenials().subscribe(() => { this.filter(); this.calcCounts(); });
  }

  filter(): void {
    const term = this.searchTerm.toLowerCase();
    this.filtered.set(
      this.denials().filter(d =>
        (!term || d.patientName.toLowerCase().includes(term) || d.claimNumber.toLowerCase().includes(term)) &&
        (!this.categoryFilter || d.category === this.categoryFilter)
      )
    );
  }

  calcCounts(): void {
    this.openCount.set(this.denials().filter(d => d.status === 'OPEN').length);
    this.verifiedCount.set(this.denials().filter(d => d.status === 'DENIAL_VERIFIED').length);
  }

  openVerify(d: DenialResponse): void {
    this.verifyTarget.set(d);
    this.verifyForm = { reasonCode: d.reasonCode || '', category: d.category || '', detailedReason: '' };
    this.verifySubmitted = false;
    (window as any).bootstrap?.Modal.getOrCreateInstance(document.getElementById('verifyModal')!).show();
  }

  submitVerify(): void {
    this.verifySubmitted = true;
    if (!this.verifyForm.reasonCode || !this.verifyForm.detailedReason) return;
    const target = this.verifyTarget();
    if (!target) return;

    this.verifySubmitting.set(true);
    this.denialSvc.verifyDenial(target.denialId, {
      reasonCode: this.verifyForm.reasonCode,
      category: this.verifyForm.category || undefined,
      detailedReason: this.verifyForm.detailedReason
    }).subscribe({
      next: res => {
        this.verifySubmitting.set(false);
        if (res.success) {
          (window as any).bootstrap?.Modal.getInstance(document.getElementById('verifyModal')!)?.hide();
          this.filter();
          this.calcCounts();
          this.showToast('Denial verified successfully!', 'success');
        } else {
          this.showToast(res.message, 'error');
        }
      },
      error: err => {
        this.verifySubmitting.set(false);
        this.showToast(err?.error?.message || 'Verification failed.', 'error');
      }
    });
  }

  viewDetail(d: DenialResponse): void {
    this.selected.set(d);
    (window as any).bootstrap?.Modal.getOrCreateInstance(document.getElementById('denialDetailModal')!).show();
  }

  downloadReport(id: number): void {
    this.denialSvc.downloadReport(id).subscribe(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `denial-report-${id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  private showToast(msg: string, type: 'success' | 'error'): void {
    this.toast.set({ msg, type });
    setTimeout(() => this.toast.set(null), 4000);
  }
}
