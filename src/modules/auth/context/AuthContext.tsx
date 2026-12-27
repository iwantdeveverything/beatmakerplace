'use client';

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { AuthUser } from '../domain/auth.types';
import { AuthService } from '../infrastructure/auth.service';
import { formatAuthError, validateEmail, validatePassword } from '../domain/auth.validation';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isCloudAuth: boolean;
  error: string | null;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (
    email: string,
    pass: string,
    displayName: string
  ) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const authService = useMemo(() => AuthService.getInstance(), []);
  const isCloudAuth = authService.isCloudAuth();

  useEffect(() => {
    const unsubscribe = authService.subscribe((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [authService]);

  const loginWithEmail = async (email: string, pass: string) => {
    setError(null);

    if (!validateEmail(email)) {
      setError('Por favor, ingresa un correo electrónico válido.');
      return;
    }

    const passValidation = validatePassword(pass);
    if (!passValidation.valid) {
      setError(passValidation.message || 'Contraseña inválida.');
      return;
    }

    try {
      setLoading(true);
      const authUser = await authService.loginWithEmail(email, pass);
      setUser(authUser);
    } catch (err) {
      setError(formatAuthError(err));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const registerWithEmail = async (
    email: string,
    pass: string,
    displayName: string
  ) => {
    setError(null);

    if (!displayName.trim() || displayName.trim().length < 2) {
      setError('Por favor, ingresa tu nombre artístico o alias (mínimo 2 caracteres).');
      return;
    }

    if (!validateEmail(email)) {
      setError('Por favor, ingresa un correo electrónico válido.');
      return;
    }

    const passValidation = validatePassword(pass);
    if (!passValidation.valid) {
      setError(passValidation.message || 'Contraseña inválida.');
      return;
    }

    try {
      setLoading(true);
      const authUser = await authService.registerWithEmail(
        email,
        pass,
        displayName
      );
      setUser(authUser);
    } catch (err) {
      setError(formatAuthError(err));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setError(null);
    try {
      setLoading(true);
      const authUser = await authService.loginWithGoogle();
      if (authUser) {
        setUser(authUser);
      }
    } catch (err) {
      setError(formatAuthError(err));
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setError(null);
    try {
      setLoading(true);
      await authService.logout();
      setUser(null);
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isCloudAuth,
        error,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
