import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header d-flex align-items-end justify-content-between">
      <div>
        <h4><i class="bi bi-journal-text me-2 text-primary"></i>Audit Logs</h4>
        <p>System activity and change history</p>
      </div>
      <select class="form-select" style="max-width:120px;" [(ngModel)]="limit" (change)="load()" [ngModelOptions]="{standalone:true}">
        <option [value]="50">Last 50</option>
        <option [value]="100">Last 100</option>
        <option [value]="200">Last 200</option>
        <option [value]="500">Last 500</option>
      </select>
    </div>

    <div class="rc-card">
      @if (loading()) {
        <div class="loading-overlay"><div class="spinner-border text-primary"></div></div>
      } @else {
        <div class="table-responsive">
          <table class="table rc-table mb-0">
            <thead>
              <tr>
                <th>#</th><th>Entity Type</th><th>Entity ID</th>
                <th>Action</th><th>User</th><th>Timestamp</th><th>Details</th>
              </tr>
            </thead>
            <tbody>
              @if (logs().length === 0) {
                <tr><td colspan="7" class="text-center py-4 text-muted">No audit logs found.</td></tr>
              }
              @for (log of logs(); track log.auditId; let i = $index) {
                <tr>
                  <td class="text-muted" style="font-size:.8rem;">{{ i + 1 }}</td>
                  <td><span class="badge bg-light text-dark border">{{ log.entityType }}</span></td>
                  <td class="text-muted">{{ log.entityId }}</td>
                  <td>
                    <span class="badge rounded-pill"
                          [class.bg-success-subtle]="log.actionType==='CREATE'"
                          [class.text-success]="log.actionType==='CREATE'"
                          [class.bg-warning-subtle]="log.actionType==='UPDATE'"
                          [class.text-warning]="log.actionType==='UPDATE'"
                          [class.bg-danger-subtle]="log.actionType==='DELETE'"
                          [class.text-danger]="log.actionType==='DELETE'"
                          [class.bg-info-subtle]="log.actionType==='STATUS_CHANGE'"
                          [class.text-info]="log.actionType==='STATUS_CHANGE'">
                      {{ log.actionType }}
                    </span>
                  </td>
                  <td>{{ log.userId }}</td>
                  <td style="font-size:.8rem;color:#64748b;">{{ log.createdAt | date:'MMM d, y h:mm a' }}</td>
                  <td>
                    @if (log.oldValue || log.newValue) {
                      <button class="btn btn-xs btn-outline-secondary" style="font-size:.75rem;padding:2px 8px;"
                              (click)="selectedLog.set(log)" data-bs-toggle="modal" data-bs-target="#logModal">
                        View
                      </button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- Log Detail Modal -->
    <div class="modal fade" id="logModal" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Audit Log Detail</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            @if (selectedLog()) {
              <div class="row g-3">
                <div class="col-6">
                  <label class="rc-form-label">Previous Value</label>
                  <pre class="bg-light p-2 rounded" style="font-size:.8rem;max-height:300px;overflow:auto;">{{ selectedLog()!.oldValue || 'N/A' }}</pre>
                </div>
                <div class="col-6">
                  <label class="rc-form-label">New Value</label>
                  <pre class="bg-light p-2 rounded" style="font-size:.8rem;max-height:300px;overflow:auto;">{{ selectedLog()!.newValue || 'N/A' }}</pre>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `
})
export class AuditLogsComponent implements OnInit {
  private userSvc = inject(UserService);

  logs = signal<any[]>([]);
  loading = signal(false);
  selectedLog = signal<any>(null);
  limit = 100;

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.userSvc.getAuditLogs(this.limit).subscribe({
      next: res => { this.logs.set(res.data ?? []); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
