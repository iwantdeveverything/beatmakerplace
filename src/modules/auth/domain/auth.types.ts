export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL?: string | null;
}

export interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  isFirebaseActive: boolean;
  error: string | null;
}
