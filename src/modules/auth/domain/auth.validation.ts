export function validateEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

export function validatePassword(password: string): { valid: boolean; message?: string } {
  if (!password || typeof password !== 'string') {
    return { valid: false, message: 'La contraseña es requerida.' };
  }
  if (password.length < 6) {
    return { valid: false, message: 'La contraseña debe tener al menos 6 caracteres.' };
  }
  return { valid: true };
}

export function formatAuthError(error: unknown): string {
  if (!error || typeof error !== 'object') {
    return 'Ocurrió un error inesperado al autenticar.';
  }

  const errObj = error as { code?: string; message?: string };
  const code = (errObj.code || '').toLowerCase();
  const message = (errObj.message || '').toLowerCase();

  if (
    code === 'invalid_credentials' ||
    code === 'invalid_grant' ||
    message.includes('invalid login credentials')
  ) {
    return 'Credenciales incorrectas. Verifica tu correo y contraseña.';
  }

  if (
    code === 'email_not_confirmed' ||
    message.includes('email not confirmed')
  ) {
    return 'Confirma tu correo electrónico antes de iniciar sesión.';
  }

  if (code === 'email_confirmation_required') {
    return (
      errObj.message ||
      'Revisa tu correo electrónico y confirma el enlace para activar tu cuenta.'
    );
  }

  if (
    code === 'user_already_exists' ||
    code === 'email_exists' ||
    message.includes('user already registered')
  ) {
    return 'Ya existe una cuenta registrada con ese correo electrónico.';
  }

  if (
    code === 'weak_password' ||
    message.includes('password should be at least')
  ) {
    return 'La contraseña es demasiado débil. Usa al menos 6 caracteres.';
  }

  if (
    code === 'over_request_rate_limit' ||
    code === 'over_email_send_rate_limit' ||
    message.includes('rate limit')
  ) {
    return 'Demasiados intentos. Espera un momento y vuelve a intentarlo.';
  }

  if (
    code === 'provider_disabled' ||
    message.includes('provider is not enabled') ||
    message.includes('unsupported provider')
  ) {
    return 'Este método de acceso no está disponible en este momento.';
  }

  if (
    code === 'validation_failed' ||
    message.includes('invalid format') ||
    message.includes('unable to validate email address')
  ) {
    return 'El formato del correo electrónico no es válido.';
  }

  if (
    code === 'network_error' ||
    message.includes('failed to fetch') ||
    message.includes('networkerror')
  ) {
    return 'Error de conexión. Verifica tu acceso a internet.';
  }

  return errObj.message || 'Ocurrió un error al iniciar sesión.';
}
