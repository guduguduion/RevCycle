import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles: string[];
}

interface NavSection {
  title: string;
  items: NavItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <div class="sidebar d-flex flex-column">
      <div class="sidebar-brand">
        <div class="d-flex align-items-center gap-2">
          <i class="bi bi-activity text-primary fs-5"></i>
          <div>
            <div class="brand-title">RevCycle</div>
            <div class="brand-subtitle">Revenue Cycle Management</div>
          </div>
        </div>
      </div>

      <nav class="flex-grow-1 py-2" style="overflow-y:auto;">
        @for (section of visibleSections(); track section.title) {
          <div class="nav-section-title">{{ section.title }}</div>
          @for (item of section.items; track item.route) {
            <a [routerLink]="item.route" routerLinkActive="active" class="nav-item-link">
              <i class="bi bi-{{ item.icon }}"></i>
              <span>{{ item.label }}</span>
            </a>
          }
        }
      </nav>

      <div class="p-3 border-top" style="border-color:rgba(255,255,255,.08)!important;">
        <div class="d-flex align-items-center gap-2 mb-2">
          <div class="rounded-circle bg-primary d-flex align-items-center justify-content-center"
               style="width:32px;height:32px;font-size:.8rem;color:#fff;flex-shrink:0;">
            {{ userInitial() }}
          </div>
          <div style="overflow:hidden;">
            <div style="font-size:.8rem;color:#fff;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              {{ auth.userName() }}
            </div>
            <div style="font-size:.7rem;color:var(--rc-sidebar-text);">{{ auth.userRole() }}</div>
          </div>
        </div>
        <button class="btn btn-sm btn-outline-secondary w-100" (click)="auth.logout()" style="color:var(--rc-sidebar-text);border-color:rgba(255,255,255,.2);">
          <i class="bi bi-box-arrow-right me-1"></i> Logout
        </button>
      </div>
    </div>
  `
})
export class SidebarComponent {
  auth = inject(AuthService);

  userInitial = computed(() => this.auth.userName().charAt(0).toUpperCase());

  private navSections: NavSection[] = [
    {
      title: 'Overview',
      items: [
        { label: 'Dashboard', icon: 'speedometer2', route: '/dashboard', roles: [] }
      ]
    },
    {
      title: 'Administration',
      items: [
        { label: 'Users', icon: 'people', route: '/admin/users', roles: ['ADMIN'] },
        { label: 'Audit Logs', icon: 'journal-text', route: '/admin/audit-logs', roles: ['ADMIN'] }
      ]
    },
    {
      title: 'Patient Management',
      items: [
        { label: 'Patients', icon: 'person-vcard', route: '/patients', roles: ['ADMIN', 'FRONT_DESK'] }
      ]
    },
    {
      title: 'Clinical',
      items: [
        { label: 'Encounters', icon: 'clipboard2-pulse', route: '/encounters', roles: ['ADMIN', 'DOCTOR', 'MEDICAL_CODER'] },
        { label: 'Charge Entry', icon: 'receipt', route: '/charges', roles: ['ADMIN', 'MEDICAL_CODER'] }
      ]
    },
    {
      title: 'Billing',
      items: [
        { label: 'Claims', icon: 'file-earmark-medical', route: '/claims', roles: ['ADMIN', 'BILLER'] },
        { label: 'Payments', icon: 'credit-card', route: '/payments', roles: ['ADMIN', 'PAYMENT_POSTER'] },
        { label: 'Denials', icon: 'x-circle', route: '/denials', roles: ['ADMIN', 'DENIAL_ANALYST'] }
      ]
    }
  ];

  visibleSections = computed(() => {
    const role = this.auth.userRole();
    return this.navSections
      .map(sec => ({
        ...sec,
        items: sec.items.filter(item => item.roles.length === 0 || item.roles.includes(role))
      }))
      .filter(sec => sec.items.length > 0);
  });
}
