const USERNAME_MIN = 3;
const USERNAME_MAX = 30;
const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;
const USERNAME_START_REGEX = /^[a-zA-Z0-9]/;

const EMAIL_MAX = 254;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const NAME_MIN = 2;
const NAME_MAX = 100;

const PASSWORD_MIN = 8;
const PASSWORD_MAX = 128;
const PASSWORD_HAS_LOWERCASE = /[a-z]/;
const PASSWORD_HAS_UPPERCASE = /[A-Z]/;
const PASSWORD_HAS_NUMBER = /[0-9]/;

export type ValidationResult = { valid: boolean; message?: string };

export function validateUsername(value: string): ValidationResult {
  const trimmed = value.trim();
  if (!trimmed) return { valid: false, message: 'Usuario requerido' };
  if (trimmed.length < USERNAME_MIN) return { valid: false, message: 'Mínimo 3 caracteres' };
  if (trimmed.length > USERNAME_MAX) return { valid: false, message: 'Máximo 30 caracteres' };
  if (!USERNAME_REGEX.test(trimmed)) return { valid: false, message: 'Solo letras, números y guión bajo' };
  if (!USERNAME_START_REGEX.test(trimmed)) return { valid: false, message: 'Debe comenzar con letra o número' };
  return { valid: true };
}

export function validateEmail(value: string): ValidationResult {
  const trimmed = value.trim();
  if (!trimmed) return { valid: false, message: 'Correo requerido' };
  if (trimmed.length > EMAIL_MAX) return { valid: false, message: 'Correo inválido' };
  if (!EMAIL_REGEX.test(trimmed)) return { valid: false, message: 'Correo electrónico inválido' };
  return { valid: true };
}

export function validateName(value: string): ValidationResult {
  const trimmed = value.trim();
  if (!trimmed) return { valid: false, message: 'Nombre requerido' };
  if (trimmed.length < NAME_MIN) return { valid: false, message: 'Mínimo 2 caracteres' };
  if (trimmed.length > NAME_MAX) return { valid: false, message: 'Máximo 100 caracteres' };
  return { valid: true };
}

export function validatePassword(value: string): ValidationResult {
  if (!value) return { valid: false, message: 'Contraseña requerida' };
  if (value.length < PASSWORD_MIN) return { valid: false, message: 'Mínimo 8 caracteres' };
  if (value.length > PASSWORD_MAX) return { valid: false, message: 'Máximo 128 caracteres' };
  if (!PASSWORD_HAS_LOWERCASE.test(value)) return { valid: false, message: 'Al menos una letra minúscula' };
  if (!PASSWORD_HAS_UPPERCASE.test(value)) return { valid: false, message: 'Al menos una letra mayúscula' };
  if (!PASSWORD_HAS_NUMBER.test(value)) return { valid: false, message: 'Al menos un número' };
  return { valid: true };
}
