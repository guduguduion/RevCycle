import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ClaimService } from '../../../core/services/claim.service';
import { ClaimResponse } from '../../../core/models/claim.model';

@Component({
  selector: 'app-claim-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page-header d-flex align-items-end justify-content-between">
      <div>
        <h4><i class="bi bi-file-earmark-medical me-2 text-primary"></i>Claims</h4>
        <p>Manage insurance claims lifecycle</p>
      </div>
      <a routerLink="/claims/new" class="btn btn-primary">
        <i class="bi bi-plus-circle me-1"></i>New Claim
      </a>
    </div>

    @if (toast()) {
      <div class="alert alert-fixed" [class.alert-success]="toast()!.type==='success'" [class.alert-danger]="toast()!.type==='error'">
        {{ toast()!.msg }}
      </div>
    }

    <!-- Status Summary -->
    <div class="row g-2 mb-3">
      @for (st of statusCounts(); track st.status) {
        <div class="col">
          <button class="w-100 btn border rc-card p-2 text-center"
                  [class.border-primary]="statusFilter === st.status"
                  (click)="filterByStatus(st.status)">
            <div class="fw-bold">{{ st.count }}</div>
            <div style="font-size:.7rem;" [class]="'badge-' + st.status.toLowerCase() + ' badge rounded-pill'">
              {{ st.status }}
            </div>
          </button>
        </div>
      }
    </div>

    <div class="rc-card">
      <div class="p-3 border-bottom d-flex align-items-center gap-3">
        <div class="input-group" style="max-width:300px;">
          <span class="input-group-text bg-white"><i class="bi bi-search text-muted"></i></span>
          <input type="text" class="form-control border-start-0" placeholder="Search claim, patient..."
                 [(ngModel)]="searchTerm" (ngModelChange)="applyFilters()">
        </div>
        <select class="form-select" style="max-width:180px;" [(ngModel)]="statusFilter" (ngModelChange)="applyFilters()">
          <option value="">All Status</option>
          <option>DRAFT</option><option>APPROVED</option>
          <option>DENIED</option><option>PAYMENT_PROCESSED</option>
        </select>
        <button class="btn btn-outline-secondary btn-sm" (click)="clearFilters()">
          <i class="bi bi-x-circle me-1"></i>Clear
        </button>
        <span class="text-muted ms-auto" style="font-size:.85rem;">{{ filtered().length }} claims</span>
      </div>

      @if (loading()) {
        <div class="loading-overlay"><div class="spinner-border text-primary"></div></div>
      } @else {
        <div class="table-responsive">
          <table class="table rc-table mb-0">
            <thead>
              <tr>
                <th>#</th><th>Claim No.</th><th>Patient</th><th>Payer</th>
                <th>Billed</th><th>Approved</th><th>Status</th><th>Created</th><th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @if (filtered().length === 0) {
                <tr><td colspan="9" class="text-center py-4 text-muted">No claims found.</td></tr>
              }
              @for (c of filtered(); track c.claimId; let i = $index) {
                <tr>
                  <td class="text-muted" style="font-size:.8rem;">{{ i + 1 }}</td>
                  <td><code style="font-size:.8rem;">{{ c.claimNumber }}</code></td>
                  <td class="fw-semibold">{{ c.patientName }}</td>
                  <td>{{ c.payerName }}</td>
                  <td>{{ c.totalBilledAmount | currency }}</td>
                  <td [class.text-success]="c.approvedAmount > 0">
                    {{ c.approvedAmount ? (c.approvedAmount | currency) : '—' }}
                  </td>
                  <td>
                    <span class="badge rounded-pill"
                          [class.badge-draft]="c.status==='DRAFT'"
                          [class.badge-approved]="c.status==='APPROVED'"
                          [class.badge-denied]="c.status==='DENIED'"
                          [class.badge-payment_processed]="c.status==='PAYMENT_PROCESSED'">
                      {{ c.status }}
                    </span>
                  </td>
                  <td style="font-size:.8rem;color:#64748b;">{{ c.createdAt | date:'MMM d, y' }}</td>
                  <td class="text-end">
                    @if (c.status === 'DRAFT') {
                      <button class="btn btn-sm btn-success me-1" (click)="scrub(c)"
                              [disabled]="scrubbingId() === c.claimId">
                        @if (scrubbingId() === c.claimId) {
                          <span class="spinner-border spinner-border-sm"></span>
                        } @else {
                          <i class="bi bi-play-circle"></i>
                        }
                        Scrub
                      </button>
                    }
                    <button class="btn btn-sm btn-outline-secondary" (click)="viewDetail(c)">
                      <i class="bi bi-eye"></i>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Detail Modal -->
    <div class="modal fade" id="claimModal" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Claim Detail — {{ selected()?.claimNumber }}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          @if (selected()) {
            <div class="modal-body">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="rc-form-label">Patient</label><p>{{ selected()!.patientName }}</p>
                  <label class="rc-form-label">Payer</label><p>{{ selected()!.payerName }}</p>
                  <label class="rc-form-label">Status</label>
                  <p><span class="badge" [class.badge-draft]="selected()!.status==='DRAFT'"
                           [class.badge-approved]="selected()!.status==='APPROVED'"
                           [class.badge-denied]="selected()!.status==='DENIED'"
                           [class.badge-payment_processed]="selected()!.status==='PAYMENT_PROCESSED'">
                    {{ selected()!.status }}</span></p>
                </div>
                <div class="col-md-6">
                  <label class="rc-form-label">Total Billed</label><p>{{ selected()!.totalBilledAmount | currency }}</p>
                  <label class="rc-form-label">Approved Amount</label>
                  <p>{{ selected()!.approvedAmount ? (selected()!.approvedAmount | currency) : '—' }}</p>
                  <label class="rc-form-label">Created</label>
                  <p>{{ selected()!.createdAt | date:'medium' }}</p>
                </div>
                @if (selected()!.decisionReasons?.length) {
                  <div class="col-12">
                    <label class="rc-form-label">Decision / Scrub Reasons</label>
                    <ul class="list-group list-group-flush">
                      @for (r of selected()!.decisionReasons; track r) {
                        <li class="list-group-item py-1 text-danger" style="font-size:.85rem;">
                          <i class="bi bi-x-circle me-1"></i>{{ r }}
                        </li>
                      }
                    </ul>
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
export class ClaimListComponent implements OnInit {
  private claimSvc = inject(ClaimService);

  loading = this.claimSvc.loading;
  claims = this.claimSvc.claims;

  searchTerm = '';
  statusFilter = '';
  filtered = signal<ClaimResponse[]>([]);
  selected = signal<ClaimResponse | null>(null);
  scrubbingId = signal<number | null>(null);
  toast = signal<{ msg: string; type: 'success' | 'error' } | null>(null);

  statusCounts = signal<{ status: string; count: number }[]>([]);

  ngOnInit(): void {
    this.claimSvc.loadClaims().subscribe(() => { this.applyFilters(); this.calcCounts(); });
  }

  applyFilters(): void {
    const term = this.searchTerm.toLowerCase();
    this.filtered.set(
      this.claims().filter(c =>
        (!term || c.patientName.toLowerCase().includes(term) || c.claimNumber.toLowerCase().includes(term)) &&
        (!this.statusFilter || c.status === this.statusFilter)
      )
    );
  }

  filterByStatus(status: string): void {
    this.statusFilter = this.statusFilter === status ? '' : status;
    this.applyFilters();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.applyFilters();
  }

  private calcCounts(): void {
    const statuses = ['DRAFT', 'APPROVED', 'DENIED', 'PAYMENT_PROCESSED'];
    this.statusCounts.set(statuses.map(s => ({
      status: s,
      count: this.claims().filter(c => c.status === s).length
    })));
  }

  scrub(claim: ClaimResponse): void {
    this.scrubbingId.set(claim.claimId);
    this.claimSvc.scrubClaim(claim.claimId).subscribe({
      next: res => {
        this.scrubbingId.set(null);
        this.calcCounts();
        this.applyFilters();
        this.showToast(`Claim ${res.data.status === 'APPROVED' ? 'APPROVED' : 'DENIED'} after scrubbing.`,
          res.data.status === 'APPROVED' ? 'success' : 'error');
      },
      error: err => {
        this.scrubbingId.set(null);
        this.showToast(err?.error?.message || 'Scrubbing failed.', 'error');
      }
    });
  }

  viewDetail(c: ClaimResponse): void {
    this.selected.set(c);
    (window as any).bootstrap?.Modal.getOrCreateInstance(document.getElementById('claimModal')!).show();
  }

  private showToast(msg: string, type: 'success' | 'error'): void {
    this.toast.set({ msg, type });
    setTimeout(() => this.toast.set(null), 4000);
  }
}
