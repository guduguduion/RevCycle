import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ChargeService } from '../../../core/services/charge.service';
import { EncounterService } from '../../../core/services/encounter.service';
import { ChargeEntryResponse } from '../../../core/models/charge.model';
import { EncounterResponse } from '../../../core/models/encounter.model';
import { ChargeFormComponent } from '../charge-form/charge-form.component';

@Component({
  selector: 'app-charge-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ChargeFormComponent],
  template: `
    <div class="page-header d-flex align-items-end justify-content-between">
      <div>
        <h4><i class="bi bi-receipt me-2 text-primary"></i>Charge Entry</h4>
        <p>Manage medical charges for encounters</p>
      </div>
    </div>

    @if (toast()) {
      <div class="alert alert-fixed" [class.alert-success]="toast()!.type==='success'" [class.alert-danger]="toast()!.type==='error'">
        {{ toast()!.msg }}
      </div>
    }

    <!-- Encounter Selector -->
    <div class="rc-card p-3 mb-3">
      <div class="row align-items-end g-3">
        <div class="col-md-6">
          <label class="rc-form-label">Select Encounter</label>
          <select class="form-select" [(ngModel)]="selectedEncounterId" (ngModelChange)="onEncounterChange()">
            <option value="">— Select Encounter —</option>
            @for (enc of encounters(); track enc.encounterId) {
              <option [value]="enc.encounterId">
                {{ enc.patientName }} — {{ enc.serviceDate | date:'MMM d, yyyy' }}
                {{ enc.charged ? '(Charged)' : '' }}
              </option>
            }
          </select>
        </div>
        @if (selectedEncounter()) {
          <div class="col-md-6">
            <div class="p-2 bg-light rounded d-flex gap-3" style="font-size:.85rem;">
              <span><strong>Patient:</strong> {{ selectedEncounter()!.patientName }}</span>
              <span><strong>Doctor:</strong> {{ selectedEncounter()!.doctorName || 'N/A' }}</span>
              <span class="badge" [class.bg-success]="selectedEncounter()!.charged" [class.bg-secondary]="!selectedEncounter()!.charged">
                {{ selectedEncounter()!.charged ? 'Charged' : 'Pending' }}
              </span>
            </div>
          </div>
        }
      </div>
    </div>

    @if (selectedEncounterId) {
      <div class="row g-3">
        <!-- Add Charge Form -->
        <div class="col-lg-5">
          <div class="rc-card p-4">
            <h6 class="fw-bold mb-3">Add Charge</h6>
            <app-charge-form [encounterId]="selectedEncounterId" (charged)="onCharged()"></app-charge-form>
          </div>
        </div>

        <!-- Charge List -->
        <div class="col-lg-7">
          <div class="rc-card">
            <div class="p-3 border-bottom d-flex align-items-center justify-content-between">
              <h6 class="fw-bold mb-0">Charges for Encounter</h6>
              <span class="badge bg-primary-subtle text-primary">{{ charges().length }} charges</span>
            </div>
            @if (loadingCharges()) {
              <div class="loading-overlay"><div class="spinner-border text-primary"></div></div>
            } @else {
              <div class="table-responsive">
                <table class="table rc-table mb-0">
                  <thead>
                    <tr><th>ICD Code</th><th>CPT Code</th><th>Units</th><th>Amount</th><th></th></tr>
                  </thead>
                  <tbody>
                    @if (charges().length === 0) {
                      <tr><td colspan="5" class="text-center py-3 text-muted">No charges added yet.</td></tr>
                    }
                    @for (c of charges(); track c.chargeId) {
                      <tr>
                        <td>
                          <code>{{ c.icdCode }}</code>
                          <div style="font-size:.75rem;color:#64748b;">{{ c.icdDescription }}</div>
                        </td>
                        <td>
                          <code>{{ c.cptCode }}</code>
                          <div style="font-size:.75rem;color:#64748b;">{{ c.cptDescription }}</div>
                        </td>
                        <td>{{ c.units }}</td>
                        <td class="fw-semibold text-success">{{ c.chargeAmount | currency }}</td>
                        <td>
                          <button class="btn btn-sm btn-outline-danger" (click)="deleteCharge(c.chargeId)"
                                  [disabled]="deletingId() === c.chargeId">
                            <i class="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    }
                  </tbody>
                  @if (charges().length > 0) {
                    <tfoot>
                      <tr>
                        <td colspan="3" class="text-end fw-bold">Total:</td>
                        <td class="fw-bold text-success">{{ totalAmount() | currency }}</td>
                        <td></td>
                      </tr>
                    </tfoot>
                  }
                </table>
              </div>
            }
          </div>
        </div>
      </div>
    } @else {
      <div class="rc-card p-5 text-center text-muted">
        <i class="bi bi-receipt fs-1 d-block mb-3 text-secondary"></i>
        <h6>Select an Encounter</h6>
        <p style="font-size:.875rem;">Choose an encounter above to view and add charges.</p>
      </div>
    }
  `
})
export class ChargeListComponent implements OnInit {
  private chargeSvc = inject(ChargeService);
  private encSvc = inject(EncounterService);
  private route = inject(ActivatedRoute);

  charges = this.chargeSvc.charges;
  loadingCharges = this.chargeSvc.loading;
  encounters = signal<EncounterResponse[]>([]);

  selectedEncounterId = '';
  selectedEncounter = signal<EncounterResponse | null>(null);
  deletingId = signal<number | null>(null);
  toast = signal<{ msg: string; type: 'success' | 'error' } | null>(null);

  totalAmount = signal(0);

  ngOnInit(): void {
    this.encSvc.loadEncounters().subscribe(res => {
      this.encounters.set(res.data ?? []);
      const id = this.route.snapshot.queryParamMap.get('encounterId');
      if (id) {
        this.selectedEncounterId = id;
        this.onEncounterChange();
      }
    });
  }

  onEncounterChange(): void {
    if (!this.selectedEncounterId) { this.selectedEncounter.set(null); return; }
    const enc = this.encounters().find(e => e.encounterId === +this.selectedEncounterId);
    this.selectedEncounter.set(enc ?? null);
    this.chargeSvc.loadChargesByEncounter(+this.selectedEncounterId).subscribe(() => this.calcTotal());
  }

  onCharged(): void {
    this.chargeSvc.loadChargesByEncounter(+this.selectedEncounterId).subscribe(() => this.calcTotal());
  }

  private calcTotal(): void {
    this.totalAmount.set(this.charges().reduce((sum, c) => sum + c.chargeAmount, 0));
  }

  deleteCharge(id: number): void {
    this.deletingId.set(id);
    this.chargeSvc.deleteCharge(id).subscribe({
      next: () => { this.deletingId.set(null); this.calcTotal(); this.showToast('Charge deleted.', 'success'); },
      error: () => { this.deletingId.set(null); this.showToast('Delete failed.', 'error'); }
    });
  }

  private showToast(msg: string, type: 'success' | 'error'): void {
    this.toast.set({ msg, type });
    setTimeout(() => this.toast.set(null), 3000);
  }
}
