import type { User as SupabaseUser } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../../../lib/supabase';
import { AuthUser } from '../domain/auth.types';

const DEV_AUTH_KEY = 'beatmakerplace_dev_user';

function mapSupabaseUser(user: SupabaseUser): AuthUser {
  // Authorization MUST come exclusively from server-controlled app_metadata, never user_metadata.
  const isAdmin = user.app_metadata?.role === 'admin';
  const displayNameMeta =
    typeof user.user_metadata?.display_name === 'string'
      ? user.user_metadata.display_name
      : typeof user.user_metadata?.full_name === 'string'
        ? user.user_metadata.full_name
        : null;
  const avatarMeta =
    typeof user.user_metadata?.avatar_url === 'string'
      ? user.user_metadata.avatar_url
      : null;

  return {
    uid: user.id,
    email: user.email ?? null,
    displayName: displayNameMeta || user.email?.split('@')[0] || (isAdmin ? 'Admin' : 'Artista'),
    photoURL: avatarMeta,
    role: isAdmin ? 'admin' : 'customer',
    isAdmin,
  };
}

function assertDevFallbackAllowed(): void {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Autenticación en la nube no configurada en producción.');
  }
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
    return isSupabaseConfigured && Boolean(supabase);
  }

  public subscribe(onUserChanged: (user: AuthUser | null) => void): () => void {
    if (this.isCloudAuth() && supabase) {
      let active = true;

      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (!active) return;
          onUserChanged(data.session?.user ? mapSupabaseUser(data.session.user) : null);
        })
        .catch(() => {
          if (!active) return;
          onUserChanged(null);
        });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return;
        onUserChanged(session?.user ? mapSupabaseUser(session.user) : null);
      });

      return () => {
        active = false;
        subscription.unsubscribe();
      };
    }

    // Fail closed in production when cloud auth is not configured
    if (process.env.NODE_ENV === 'production') {
      onUserChanged(null);
      return () => {};
    }

    // Local/Dev-only fallback
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(DEV_AUTH_KEY);
        if (stored) {
          onUserChanged(JSON.parse(stored) as AuthUser);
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
    if (this.isCloudAuth() && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: pass,
      });
      if (error) throw error;
      if (!data.user) {
        throw new Error('No se pudo obtener la sesión del usuario.');
      }
      return mapSupabaseUser(data.user);
    }

    assertDevFallbackAllowed();

    // Local/Dev-only fallback
    const cleanEmail = email.trim().toLowerCase();
    const slug = cleanEmail.replace(/[^a-z0-9]/g, '-');
    const isAdmin =
      typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
    const devUser: AuthUser = {
      uid: `dev-user-${slug}`,
      email: cleanEmail,
      displayName: cleanEmail.split('@')[0] || 'Artista',
      role: isAdmin ? 'admin' : 'customer',
      isAdmin,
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

    if (this.isCloudAuth() && supabase) {
      const emailRedirectTo =
        typeof window !== 'undefined'
          ? `${window.location.origin}/perfil`
          : undefined;
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: pass,
        options: {
          emailRedirectTo,
          data: {
            display_name: cleanName,
          },
        },
      });
      if (error) throw error;
      if (!data.session) {
        const confirmErr = new Error(
          'Te enviamos un correo para confirmar tu cuenta. Verificá tu bandeja de entrada antes de iniciar sesión.'
        ) as Error & { code?: string };
        confirmErr.code = 'email_confirmation_required';
        throw confirmErr;
      }
      if (!data.user) {
        throw new Error('No se pudo crear la cuenta.');
      }
      return mapSupabaseUser(data.user);
    }

    assertDevFallbackAllowed();

    const cleanEmail = email.trim().toLowerCase();
    const slug = cleanEmail.replace(/[^a-z0-9]/g, '-');
    const devUser: AuthUser = {
      uid: `dev-user-${slug}`,
      email: cleanEmail,
      displayName: cleanName,
      role: 'customer',
      isAdmin: false,
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem(DEV_AUTH_KEY, JSON.stringify(devUser));
    }
    return devUser;
  }

  public async loginWithGoogle(): Promise<AuthUser | null> {
    if (this.isCloudAuth() && supabase) {
      const redirectTo =
        typeof window !== 'undefined'
          ? `${window.location.origin}${window.location.pathname}`
          : undefined;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
        },
      });
      if (error) throw error;
      // OAuth redirects the browser tab; session arrives via onAuthStateChange on return.
      return null;
    }

    assertDevFallbackAllowed();

    const isAdmin =
      typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
    const devUser: AuthUser = {
      uid: 'google-dev-id',
      email: 'producer@beatmakerplace.com',
      displayName: 'Google Producer (Demo)',
      role: isAdmin ? 'admin' : 'customer',
      isAdmin,
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem(DEV_AUTH_KEY, JSON.stringify(devUser));
    }
    return devUser;
  }

  public async logout(): Promise<void> {
    if (this.isCloudAuth() && supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      return;
    }

    if (typeof window !== 'undefined') {
      localStorage.removeItem(DEV_AUTH_KEY);
    }
  }
}
