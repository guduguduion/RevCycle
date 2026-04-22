import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { LayoutComponent } from './shared/components/layout/layout.component';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      // Admin routes
      {
        path: 'admin/users',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () => import('./features/admin/user-list/user-list.component').then(m => m.UserListComponent)
      },
      {
        path: 'admin/users/new',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () => import('./features/admin/user-form/user-form.component').then(m => m.UserFormComponent)
      },
      {
        path: 'admin/users/:id/edit',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () => import('./features/admin/user-form/user-form.component').then(m => m.UserFormComponent)
      },
      {
        path: 'admin/audit-logs',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadComponent: () => import('./features/admin/audit-logs/audit-logs.component').then(m => m.AuditLogsComponent)
      },
      // Patient routes
      {
        path: 'patients',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'FRONT_DESK'] },
        loadComponent: () => import('./features/patients/patient-list/patient-list.component').then(m => m.PatientListComponent)
      },
      {
        path: 'patients/new',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'FRONT_DESK'] },
        loadComponent: () => import('./features/patients/patient-form/patient-form.component').then(m => m.PatientFormComponent)
      },
      {
        path: 'patients/:id/edit',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'FRONT_DESK'] },
        loadComponent: () => import('./features/patients/patient-form/patient-form.component').then(m => m.PatientFormComponent)
      },
      // Encounter routes
      {
        path: 'encounters',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'DOCTOR', 'MEDICAL_CODER'] },
        loadComponent: () => import('./features/encounters/encounter-list/encounter-list.component').then(m => m.EncounterListComponent)
      },
      {
        path: 'encounters/new',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'DOCTOR'] },
        loadComponent: () => import('./features/encounters/encounter-form/encounter-form.component').then(m => m.EncounterFormComponent)
      },
      // Charge routes
      {
        path: 'charges',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'MEDICAL_CODER'] },
        loadComponent: () => import('./features/charges/charge-list/charge-list.component').then(m => m.ChargeListComponent)
      },
      // Claim routes
      {
        path: 'claims',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'BILLER'] },
        loadComponent: () => import('./features/claims/claim-list/claim-list.component').then(m => m.ClaimListComponent)
      },
      {
        path: 'claims/new',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'BILLER'] },
        loadComponent: () => import('./features/claims/claim-form/claim-form.component').then(m => m.ClaimFormComponent)
      },
      // Payment routes
      {
        path: 'payments',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'PAYMENT_POSTER'] },
        loadComponent: () => import('./features/payments/payment-list/payment-list.component').then(m => m.PaymentListComponent)
      },
      // Denial routes
      {
        path: 'denials',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'DENIAL_ANALYST'] },
        loadComponent: () => import('./features/denials/denial-list/denial-list.component').then(m => m.DenialListComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
