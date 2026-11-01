import { describe, it, expect } from 'vitest';
import {
  validateEmail,
  validatePassword,
  formatAuthError,
} from './auth.validation';

describe('Auth Validation & Error Helpers', () => {
  describe('validateEmail', () => {
    it('accepts valid email addresses', () => {
      expect(validateEmail('producer@beatmakerplace.com')).toBe(true);
      expect(validateEmail('beatmaker@gmail.com')).toBe(true);
    });

    it('rejects invalid email formats', () => {
      expect(validateEmail('')).toBe(false);
      expect(validateEmail('notanemail')).toBe(false);
      expect(validateEmail('producer@')).toBe(false);
      expect(validateEmail('@domain.com')).toBe(false);
    });
  });

  describe('validatePassword', () => {
    it('accepts passwords with 6 or more characters', () => {
      expect(validatePassword('123456')).toEqual({ valid: true });
      expect(validatePassword('superSecurePass123!')).toEqual({ valid: true });
    });

    it('rejects passwords shorter than 6 characters', () => {
      const res = validatePassword('12345');
      expect(res.valid).toBe(false);
      expect(res.message).toContain('al menos 6 caracteres');
    });

    it('rejects empty passwords', () => {
      const res = validatePassword('');
      expect(res.valid).toBe(false);
      expect(res.message).toBe('La contraseña es requerida.');
    });
  });

  describe('formatAuthError', () => {
    it('translates common Firebase error codes into friendly Spanish', () => {
      expect(formatAuthError({ code: 'auth/invalid-credential' })).toBe(
        'Credenciales incorrectas. Verificá tu correo y contraseña.'
      );
      expect(formatAuthError({ code: 'auth/user-not-found' })).toBe(
        'Credenciales incorrectas. Verificá tu correo y contraseña.'
      );
      expect(formatAuthError({ code: 'auth/popup-closed-by-user' })).toBe(
        'Se cerró la ventana de inicio de sesión de Google.'
      );
    });

    it('handles unexpected errors gracefully', () => {
      expect(formatAuthError(null)).toBe('Ocurrió un error inesperado al autenticar.');
      expect(formatAuthError({ message: 'Custom server error' })).toBe('Custom server error');
    });
  });
});
