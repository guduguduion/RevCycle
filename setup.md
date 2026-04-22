# RevCycle Frontend - Setup Guide

## Prerequisites
- Node.js 18+ installed
- Angular CLI 17+: `npm install -g @angular/cli@17`

## Installation

```bash
cd revcyclefrontend
npm install
```

## Running the App

```bash
npm start
# App runs at http://localhost:4200
```

## Backend
The backend must be running at `http://localhost:8081`

## Default Credentials (from DataInitializer)
Login with the admin user seeded by the backend's DataInitializer.

## Project Structure

```
src/app/
├── core/
│   ├── models/         # TypeScript interfaces matching all DTOs
│   ├── services/       # API services using inject() + signals
│   ├── guards/         # authGuard, roleGuard
│   └── interceptors/   # JWT token interceptor
├── shared/
│   └── components/
│       ├── layout/     # Main shell (sidebar + navbar + outlet)
│       ├── sidebar/    # Role-aware navigation
│       └── navbar/     # Top bar with user info
└── features/
    ├── auth/login/         # Login page
    ├── dashboard/          # KPI cards + Chart.js charts
    ├── admin/
    │   ├── user-list/      # User management table
    │   ├── user-form/      # Create/Edit user form
    │   └── audit-logs/     # System audit trail
    ├── patients/
    │   ├── patient-list/   # Patient registry
    │   └── patient-form/   # Register/Edit patient + insurance
    ├── encounters/
    │   ├── encounter-list/ # All encounters
    │   └── encounter-form/ # Create encounter with patient selector
    ├── charges/
    │   ├── charge-list/    # Encounter charges with ICD/CPT search
    │   └── charge-form/    # Inline charge add with autocomplete
    ├── claims/
    │   ├── claim-list/     # Claims with Scrub action
    │   └── claim-form/     # Create claim from charged encounters
    ├── payments/
    │   └── payment-list/   # Approved claims + Post payment + Invoice download
    └── denials/
        └── denial-list/    # Denials with Verify action + Report download
```

## Features Implemented
- JWT authentication with token stored in localStorage
- Role-based route protection (ADMIN, FRONT_DESK, DOCTOR, MEDICAL_CODER, BILLER, PAYMENT_POSTER, DENIAL_ANALYST)
- Angular Signals for reactive state management (signal, computed, toSignal, inject)
- Bootstrap 5 responsive UI with Bootstrap Icons
- Chart.js integration for dashboard charts (pie/doughnut, bar)
- Form validation with reactive forms (FormBuilder, Validators)
- ICD/CPT code autocomplete search
- Claim scrubbing workflow
- Payment processing with auto-calculation
- PDF invoice/report download
- Audit log viewer
- Toast notifications for all operations
- Soft delete for patients
- Lazy-loaded feature routes
