export type AuthRole = 'admin' | 'customer';

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL?: string | null;
  role: AuthRole;
  isAdmin: boolean;
}

export interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  isCloudAuth: boolean;
  error: string | null;
}
