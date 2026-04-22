import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="top-navbar d-flex align-items-center justify-content-between">
      <div class="d-flex align-items-center gap-2">
        <h6 class="mb-0 text-secondary fw-normal" style="font-size:.85rem;">
          <i class="bi bi-house me-1"></i>
          <span class="text-muted">{{ pageTitle() }}</span>
        </h6>
      </div>
      <div class="d-flex align-items-center gap-3">
        <span class="badge bg-primary-subtle text-primary rounded-pill px-3">
          <i class="bi bi-shield-check me-1"></i>{{ auth.userRole() }}
        </span>
        <div class="d-flex align-items-center gap-2">
          <div class="rounded-circle bg-primary d-flex align-items-center justify-content-center text-white"
               style="width:34px;height:34px;font-size:.85rem;font-weight:700;">
            {{ initial() }}
          </div>
          <span style="font-size:.875rem;font-weight:600;color:#1e293b;">{{ auth.userName() }}</span>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  initial = computed(() => this.auth.userName().charAt(0).toUpperCase());

  pageTitle = computed(() => {
    const url = this.router.url;
    const map: Record<string, string> = {
      '/dashboard': 'Dashboard',
      '/admin/users': 'User Management',
      '/admin/audit-logs': 'Audit Logs',
      '/patients': 'Patients',
      '/encounters': 'Encounters',
      '/charges': 'Charge Entry',
      '/claims': 'Claims',
      '/payments': 'Payments',
      '/denials': 'Denials'
    };
    for (const [key, val] of Object.entries(map)) {
      if (url.startsWith(key)) return val;
    }
    return 'RevCycle';
  });
}
