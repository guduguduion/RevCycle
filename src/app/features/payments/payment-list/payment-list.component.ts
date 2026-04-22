import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PaymentService } from '../../../core/services/payment.service';
import { ClaimResponse } from '../../../core/models/claim.model';
import { PaymentResponse } from '../../../core/models/payment.model';

@Component({
  selector: 'app-payment-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page-header d-flex align-items-end justify-content-between">
      <div>
        <h4><i class="bi bi-credit-card me-2 text-primary"></i>Payments</h4>
        <p>Process and review insurance payments</p>
      </div>
      <button class="btn btn-primary" (click)="showPaymentModal()">
        <i class="bi bi-plus-circle me-1"></i>Process Payment
      </button>
    </div>

    @if (toast()) {
      <div class="alert alert-fixed" [class.alert-success]="toast()!.type==='success'" [class.alert-danger]="toast()!.type==='error'">
        {{ toast()!.msg }}
      </div>
    }

    <!-- Approved Claims awaiting payment -->
    <div class="rc-card mb-4">
      <div class="p-3 border-bottom d-flex align-items-center justify-content-between">
        <h6 class="fw-bold mb-0"><i class="bi bi-check-circle text-success me-1"></i>Approved Claims — Ready for Payment</h6>
        <button class="btn btn-sm btn-outline-secondary" (click)="loadApprovedClaims()">
          <i class="bi bi-arrow-clockwise me-1"></i>Refresh
        </button>
      </div>
      @if (loadingApproved()) {
        <div class="loading-overlay"><div class="spinner-border text-primary"></div></div>
      } @else if (approvedClaims().length === 0) {
        <div class="p-4 text-center text-muted">
          <i class="bi bi-check2-all fs-2 text-success d-block mb-2"></i>
          No approved claims pending payment.
        </div>
      } @else {
        <div class="table-responsive">
          <table class="table rc-table mb-0">
            <thead>
              <tr><th>Claim No.</th><th>Patient</th><th>Payer</th><th>Billed</th><th>Approved (80%)</th><th></th></tr>
            </thead>
            <tbody>
              @for (c of approvedClaims(); track c.claimId) {
                <tr>
                  <td><code style="font-size:.8rem;">{{ c.claimNumber }}</code></td>
                  <td class="fw-semibold">{{ c.patientName }}</td>
                  <td>{{ c.payerName }}</td>
                  <td>{{ c.totalBilledAmount | currency }}</td>
                  <td class="text-success fw-semibold">{{ c.approvedAmount | currency }}</td>
                  <td>
                    <button class="btn btn-sm btn-primary" (click)="openPaymentForm(c)">
                      <i class="bi bi-cash-coin me-1"></i>Post Payment
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Payment History -->
    <div class="rc-card">
      <div class="p-3 border-bottom">
        <h6 class="fw-bold mb-0"><i class="bi bi-clock-history me-1 text-primary"></i>Payment History</h6>
      </div>
      @if (payments().length === 0) {
        <div class="p-4 text-center text-muted">No payments processed yet.</div>
      } @else {
        <div class="table-responsive">
          <table class="table rc-table mb-0">
            <thead>
              <tr>
                <th>Claim No.</th><th>Patient</th><th>Payer</th><th>Billed</th>
                <th>Insurance Paid</th><th>Patient Paid</th><th>Adjustment</th>
                <th>Posted By</th><th>Date</th><th></th>
              </tr>
            </thead>
            <tbody>
              @for (p of payments(); track p.paymentId) {
                <tr>
                  <td><code style="font-size:.8rem;">{{ p.claimNumber }}</code></td>
                  <td class="fw-semibold">{{ p.patientName }}</td>
                  <td>{{ p.payerName }}</td>
                  <td>{{ p.totalBilledAmount | currency }}</td>
                  <td class="text-success">{{ p.insurancePayment | currency }}</td>
                  <td class="text-warning">{{ p.patientPayment | currency }}</td>
                  <td class="text-danger">{{ p.adjustmentAmount | currency }}</td>
                  <td style="font-size:.8rem;">{{ p.postedBy }}</td>
                  <td style="font-size:.8rem;color:#64748b;">{{ p.datePosted | date:'MMM d, y' }}</td>
                  <td>
                    <button class="btn btn-sm btn-outline-secondary" (click)="downloadInvoice(p.paymentId)"
                            title="Download Invoice">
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

    <!-- Payment Modal -->
    <div class="modal fade" id="paymentModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Post Payment</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          @if (selectedClaim()) {
            <div class="modal-body">
              <div class="p-3 bg-light rounded mb-4">
                <div class="row g-2" style="font-size:.85rem;">
                  <div class="col-6"><span class="text-muted">Claim:</span> <code>{{ selectedClaim()!.claimNumber }}</code></div>
                  <div class="col-6"><span class="text-muted">Patient:</span> {{ selectedClaim()!.patientName }}</div>
                  <div class="col-6"><span class="text-muted">Payer:</span> {{ selectedClaim()!.payerName }}</div>
                  <div class="col-6"><span class="text-muted">Billed:</span> {{ selectedClaim()!.totalBilledAmount | currency }}</div>
                  <div class="col-12">
                    <span class="text-muted">Approved Amount:</span>
                    <span class="text-success fw-bold ms-1">{{ selectedClaim()!.approvedAmount | currency }}</span>
                  </div>
                </div>
              </div>

              <div class="mb-3">
                <label class="rc-form-label">Adjustment Reason <span class="text-danger">*</span></label>
                <textarea class="form-control" [(ngModel)]="adjustmentReason" rows="2"
                          placeholder="e.g. Contractual adjustment per insurance plan"
                          [class.is-invalid]="showValidation && !adjustmentReason"></textarea>
                @if (showValidation && !adjustmentReason) {
                  <div class="invalid-feedback d-block">Adjustment reason is required.</div>
                }
              </div>

              <div class="mb-3">
                <label class="rc-form-label">Transaction Reference (Optional)</label>
                <input type="text" class="form-control" [(ngModel)]="transactionRef"
                       placeholder="e.g. TXN-2024-001234">
              </div>

              <div class="alert alert-info" style="font-size:.85rem;">
                <i class="bi bi-info-circle me-1"></i>
                Payment amounts are auto-calculated based on coverage limit and approved amount.
              </div>
            </div>
          }
          <div class="modal-footer">
            <button class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
            <button class="btn btn-primary" (click)="submitPayment()" [disabled]="processingPayment()">
              @if (processingPayment()) { <span class="spinner-border spinner-border-sm me-1"></span> }
              Post Payment
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PaymentListComponent implements OnInit {
  private paySvc = inject(PaymentService);

  payments = this.paySvc.payments;

  approvedClaims = signal<ClaimResponse[]>([]);
  selectedClaim = signal<ClaimResponse | null>(null);
  loadingApproved = signal(false);
  processingPayment = signal(false);
  toast = signal<{ msg: string; type: 'success' | 'error' } | null>(null);

  adjustmentReason = '';
  transactionRef = '';
  showValidation = false;

  ngOnInit(): void {
    this.loadApprovedClaims();
  }

  loadApprovedClaims(): void {
    this.loadingApproved.set(true);
    this.paySvc.getApprovedClaims().subscribe({
      next: res => { this.approvedClaims.set(res.data ?? []); this.loadingApproved.set(false); },
      error: () => this.loadingApproved.set(false)
    });
  }

  showPaymentModal(): void {
    if (this.approvedClaims().length > 0) {
      this.openPaymentForm(this.approvedClaims()[0]);
    } else {
      this.showToast('No approved claims available for payment.', 'error');
    }
  }

  openPaymentForm(claim: ClaimResponse): void {
    this.selectedClaim.set(claim);
    this.adjustmentReason = '';
    this.transactionRef = '';
    this.showValidation = false;
    (window as any).bootstrap?.Modal.getOrCreateInstance(document.getElementById('paymentModal')!).show();
  }

  submitPayment(): void {
    this.showValidation = true;
    if (!this.adjustmentReason) return;
    const claim = this.selectedClaim();
    if (!claim) return;

    this.processingPayment.set(true);
    this.paySvc.processPayment({
      claimId: claim.claimId,
      adjustmentReason: this.adjustmentReason,
      transactionReference: this.transactionRef || undefined
    }).subscribe({
      next: res => {
        this.processingPayment.set(false);
        if (res.success) {
          (window as any).bootstrap?.Modal.getInstance(document.getElementById('paymentModal')!)?.hide();
          this.approvedClaims.update(list => list.filter(c => c.claimId !== claim.claimId));
          this.showToast('Payment posted successfully!', 'success');
        } else {
          this.showToast(res.message, 'error');
        }
      },
      error: err => {
        this.processingPayment.set(false);
        this.showToast(err?.error?.message || 'Payment processing failed.', 'error');
      }
    });
  }

  downloadInvoice(paymentId: number): void {
    this.paySvc.downloadInvoice(paymentId).subscribe(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${paymentId}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  private showToast(msg: string, type: 'success' | 'error'): void {
    this.toast.set({ msg, type });
    setTimeout(() => this.toast.set(null), 4000);
  }
}
