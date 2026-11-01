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
  const code = errObj.code || '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Credenciales incorrectas. Verificá tu correo y contraseña.';
    case 'auth/invalid-email':
      return 'El formato del correo electrónico no es válido.';
    case 'auth/user-disabled':
      return 'Esta cuenta ha sido inhabilitada.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos fallidos. Por favor, intentá más tarde.';
    case 'auth/popup-closed-by-user':
      return 'Se cerró la ventana de inicio de sesión de Google.';
    case 'auth/popup-blocked':
      return 'El navegador bloqueó la ventana emergente de Google. Habilitala e intentá de nuevo.';
    case 'auth/network-request-failed':
      return 'Error de red. Verificá tu conexión a internet.';
    case 'auth/operation-not-allowed':
      return 'El método de autenticación no está habilitado en Firebase Console.';
    default:
      return errObj.message || 'Error al autenticar.';
  }
}
