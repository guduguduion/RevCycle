import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { EncounterService } from '../../../core/services/encounter.service';
import { EncounterResponse } from '../../../core/models/encounter.model';

@Component({
  selector: 'app-encounter-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="page-header d-flex align-items-end justify-content-between">
      <div>
        <h4><i class="bi bi-clipboard2-pulse me-2 text-primary"></i>Encounters</h4>
        <p>Patient visit encounters and diagnosis records</p>
      </div>
      <a routerLink="/encounters/new" class="btn btn-primary">
        <i class="bi bi-plus-circle me-1"></i>New Encounter
      </a>
    </div>

    <div class="rc-card">
      <div class="p-3 border-bottom d-flex align-items-center gap-3">
        <div class="input-group" style="max-width:320px;">
          <span class="input-group-text bg-white"><i class="bi bi-search text-muted"></i></span>
          <input type="text" class="form-control border-start-0" placeholder="Search by patient or doctor..."
                 [(ngModel)]="searchTerm" (ngModelChange)="filter()">
        </div>
        <select class="form-select" style="max-width:160px;" [(ngModel)]="chargedFilter" (ngModelChange)="filter()">
          <option value="">All</option>
          <option value="true">Charged</option>
          <option value="false">Uncharged</option>
        </select>
        <span class="text-muted ms-auto" style="font-size:.85rem;">{{ filtered().length }} encounters</span>
      </div>

      @if (loading()) {
        <div class="loading-overlay"><div class="spinner-border text-primary"></div></div>
      } @else {
        <div class="table-responsive">
          <table class="table rc-table mb-0">
            <thead>
              <tr>
                <th>#</th><th>Patient</th><th>Doctor</th><th>Service Date</th>
                <th>Diagnosis Notes</th><th>Charged</th><th>Created</th><th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @if (filtered().length === 0) {
                <tr><td colspan="8" class="text-center py-4 text-muted">No encounters found.</td></tr>
              }
              @for (enc of filtered(); track enc.encounterId; let i = $index) {
                <tr>
                  <td class="text-muted" style="font-size:.8rem;">{{ i + 1 }}</td>
                  <td class="fw-semibold">{{ enc.patientName }}</td>
                  <td>{{ enc.doctorName || '—' }}</td>
                  <td>{{ enc.serviceDate | date:'MMM d, yyyy' }}</td>
                  <td>
                    <span style="font-size:.85rem;color:#475569;max-width:200px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                      {{ enc.diagnosisNotes || '—' }}
                    </span>
                  </td>
                  <td>
                    <span class="badge rounded-pill"
                          [class.bg-success]="enc.charged"
                          [class.bg-secondary]="!enc.charged">
                      {{ enc.charged ? 'Charged' : 'Pending' }}
                    </span>
                  </td>
                  <td style="font-size:.8rem;color:#64748b;">{{ enc.createdAt | date:'MMM d, y' }}</td>
                  <td class="text-end">
                    <a [routerLink]="['/charges']" [queryParams]="{ encounterId: enc.encounterId }"
                       class="btn btn-sm btn-outline-primary me-1" title="Add Charge">
                      <i class="bi bi-receipt"></i>
                    </a>
                    <button class="btn btn-sm btn-outline-secondary" (click)="viewDetails(enc)" title="View Details">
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
    <div class="modal fade" id="encModal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Encounter Detail</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          @if (selected()) {
            <div class="modal-body">
              <div class="row g-2">
                <div class="col-6"><label class="rc-form-label">Patient</label><p>{{ selected()!.patientName }}</p></div>
                <div class="col-6"><label class="rc-form-label">Doctor</label><p>{{ selected()!.doctorName || 'N/A' }}</p></div>
                <div class="col-6"><label class="rc-form-label">Service Date</label><p>{{ selected()!.serviceDate | date:'fullDate' }}</p></div>
                <div class="col-6"><label class="rc-form-label">Charged?</label>
                  <p><span class="badge" [class.bg-success]="selected()!.charged" [class.bg-secondary]="!selected()!.charged">
                    {{ selected()!.charged ? 'Yes' : 'No' }}</span>
                  </p>
                </div>
                <div class="col-12"><label class="rc-form-label">Diagnosis Notes</label>
                  <p style="white-space:pre-wrap;">{{ selected()!.diagnosisNotes || 'None' }}</p></div>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class EncounterListComponent implements OnInit {
  private encSvc = inject(EncounterService);

  loading = this.encSvc.loading;
  encounters = this.encSvc.encounters;

  searchTerm = '';
  chargedFilter = '';
  filtered = signal<EncounterResponse[]>([]);
  selected = signal<EncounterResponse | null>(null);

  ngOnInit(): void {
    this.encSvc.loadEncounters().subscribe(() => this.filter());
  }

  filter(): void {
    const term = this.searchTerm.toLowerCase();
    this.filtered.set(
      this.encounters().filter(e =>
        (!term || e.patientName.toLowerCase().includes(term) || (e.doctorName ?? '').toLowerCase().includes(term)) &&
        (this.chargedFilter === '' || String(e.charged) === this.chargedFilter)
      )
    );
  }

  viewDetails(enc: EncounterResponse): void {
    this.selected.set(enc);
    (window as any).bootstrap?.Modal.getOrCreateInstance(document.getElementById('encModal')!).show();
  }
}
