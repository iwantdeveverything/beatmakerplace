import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../../../lib/firebase';
import { AuthUser } from '../domain/auth.types';

const DEV_AUTH_KEY = 'beatmakerplace_dev_user';

function mapFirebaseUser(user: FirebaseUser): AuthUser {
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName || user.email?.split('@')[0] || 'Admin',
    photoURL: user.photoURL,
  };
}

export class AuthService {
  private static instance: AuthService | null = null;

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  public isCloudAuth(): boolean {
    return isFirebaseConfigured && Boolean(auth);
  }

  public subscribe(onUserChanged: (user: AuthUser | null) => void): () => void {
    if (this.isCloudAuth() && auth) {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser) {
          onUserChanged(mapFirebaseUser(firebaseUser));
        } else {
          onUserChanged(null);
        }
      });
      return unsubscribe;
    }

    // Dev/Local fallback: check local storage
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(DEV_AUTH_KEY);
        if (stored) {
          onUserChanged(JSON.parse(stored));
        } else {
          onUserChanged(null);
        }
      } catch {
        onUserChanged(null);
      }
    } else {
      onUserChanged(null);
    }

    return () => {};
  }

  public async loginWithEmail(email: string, pass: string): Promise<AuthUser> {
    if (this.isCloudAuth() && auth) {
      const userCredential = await signInWithEmailAndPassword(auth, email, pass);
      return mapFirebaseUser(userCredential.user);
    }

    // Dev fallback
    const cleanEmail = email.trim().toLowerCase();
    const slug = cleanEmail.replace(/[^a-z0-9]/g, '-');
    const devUser: AuthUser = {
      uid: `dev-user-${slug}`,
      email: cleanEmail,
      displayName: cleanEmail.split('@')[0] || 'Artista',
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem(DEV_AUTH_KEY, JSON.stringify(devUser));
    }
    return devUser;
  }

  public async registerWithEmail(
    email: string,
    pass: string,
    displayName: string
  ): Promise<AuthUser> {
    const cleanName = displayName.trim() || email.split('@')[0] || 'Artista';

    if (this.isCloudAuth() && auth) {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        pass
      );
      await updateProfile(userCredential.user, { displayName: cleanName });
      return {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        displayName: cleanName,
        photoURL: userCredential.user.photoURL,
      };
    }

    const cleanEmail = email.trim().toLowerCase();
    const slug = cleanEmail.replace(/[^a-z0-9]/g, '-');
    const devUser: AuthUser = {
      uid: `dev-user-${slug}`,
      email: cleanEmail,
      displayName: cleanName,
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem(DEV_AUTH_KEY, JSON.stringify(devUser));
    }
    return devUser;
  }

  public async loginWithGoogle(): Promise<AuthUser> {
    if (this.isCloudAuth() && auth) {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      return mapFirebaseUser(result.user);
    }

    // Dev fallback for Google login
    const devUser: AuthUser = {
      uid: 'google-dev-id',
      email: 'producer@beatmakerplace.com',
      displayName: 'Google Producer (Demo)',
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem(DEV_AUTH_KEY, JSON.stringify(devUser));
    }
    return devUser;
  }

  public async logout(): Promise<void> {
    if (this.isCloudAuth() && auth) {
      await firebaseSignOut(auth);
      return;
    }

    if (typeof window !== 'undefined') {
      localStorage.removeItem(DEV_AUTH_KEY);
    }
  }
}
