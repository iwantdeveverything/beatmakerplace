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
    it('translates common auth error codes and messages into neutral Spanish', () => {
      expect(formatAuthError({ code: 'invalid_credentials' })).toBe(
        'Credenciales incorrectas. Verifica tu correo y contraseña.'
      );
      expect(formatAuthError({ message: 'Invalid login credentials' })).toBe(
        'Credenciales incorrectas. Verifica tu correo y contraseña.'
      );
      expect(formatAuthError({ code: 'email_not_confirmed' })).toBe(
        'Confirma tu correo electrónico antes de iniciar sesión.'
      );
      expect(formatAuthError({ code: 'user_already_exists' })).toBe(
        'Ya existe una cuenta registrada con ese correo electrónico.'
      );
      expect(formatAuthError({ code: 'over_request_rate_limit' })).toBe(
        'Demasiados intentos. Espera un momento y vuelve a intentarlo.'
      );
      expect(formatAuthError({ code: 'provider_disabled' })).toBe(
        'Este método de acceso no está disponible en este momento.'
      );
      expect(formatAuthError({ code: 'weak_password' })).toBe(
        'La contraseña es demasiado débil. Usa al menos 6 caracteres.'
      );
      expect(formatAuthError({ message: 'Failed to fetch' })).toBe(
        'Error de conexión. Verifica tu acceso a internet.'
      );
    });

    it('handles unexpected errors gracefully', () => {
      expect(formatAuthError(null)).toBe('Ocurrió un error inesperado al autenticar.');
      expect(formatAuthError({ message: 'Custom server error' })).toBe('Custom server error');
    });
  });
});
