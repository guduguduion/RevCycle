export interface CreateUserRequest {
  name: string;
  email: string;
  phone?: string;
  password: string;
  roleId: number;
}

export interface UpdateUserRequest {
  name: string;
  email: string;
  phone?: string;
  roleId: number;
}

export interface UserResponse {
  userId: number;
  name: string;
  email: string;
  phone: string;
  roleName: string;
  isActive: boolean;
  createdAt: string;
}

export interface Role {
  roleId: number;
  roleName: string;
}

export const ROLE_OPTIONS: Role[] = [
  { roleId: 1, roleName: 'ADMIN' },
  { roleId: 2, roleName: 'FRONT_DESK' },
  { roleId: 3, roleName: 'DOCTOR' },
  { roleId: 4, roleName: 'MEDICAL_CODER' },
  { roleId: 5, roleName: 'BILLER' },
  { roleId: 6, roleName: 'PAYMENT_POSTER' },
  { roleId: 7, roleName: 'DENIAL_ANALYST' }
];
