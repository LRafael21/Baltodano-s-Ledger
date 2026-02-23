import { validateUsername, validateEmail, validateName, validatePassword } from '../validation';

describe('validateUsername', () => {
  it('rechaza vacío', () => {
    expect(validateUsername('')).toEqual({ valid: false, message: 'Usuario requerido' });
    expect(validateUsername('   ')).toEqual({ valid: false, message: 'Usuario requerido' });
  });

  it('rechaza menos de 3 caracteres', () => {
    expect(validateUsername('ab')).toEqual({ valid: false, message: 'Mínimo 3 caracteres' });
  });

  it('rechaza más de 30 caracteres', () => {
    expect(validateUsername('a'.repeat(31))).toEqual({ valid: false, message: 'Máximo 30 caracteres' });
  });

  it('rechaza caracteres especiales', () => {
    expect(validateUsername('user-name')).toEqual({ valid: false, message: 'Solo letras, números y guión bajo' });
  });

  it('acepta usuario válido', () => {
    expect(validateUsername('testuser')).toEqual({ valid: true });
    expect(validateUsername('User_123')).toEqual({ valid: true });
  });
});

describe('validateEmail', () => {
  it('rechaza vacío', () => {
    expect(validateEmail('')).toEqual({ valid: false, message: 'Correo requerido' });
  });

  it('rechaza formato inválido', () => {
    expect(validateEmail('invalid')).toEqual({ valid: false, message: 'Correo electrónico inválido' });
  });

  it('acepta email válido', () => {
    expect(validateEmail('user@example.com')).toEqual({ valid: true });
  });
});

describe('validateName', () => {
  it('rechaza vacío', () => {
    expect(validateName('')).toEqual({ valid: false, message: 'Nombre requerido' });
  });

  it('rechaza menos de 2 caracteres', () => {
    expect(validateName('A')).toEqual({ valid: false, message: 'Mínimo 2 caracteres' });
  });

  it('acepta nombre válido', () => {
    expect(validateName('Juan')).toEqual({ valid: true });
  });
});

describe('validatePassword', () => {
  it('rechaza vacío', () => {
    expect(validatePassword('')).toEqual({ valid: false, message: 'Contraseña requerida' });
  });

  it('rechaza menos de 8 caracteres', () => {
    expect(validatePassword('Ab1')).toEqual({ valid: false, message: 'Mínimo 8 caracteres' });
  });

  it('rechaza sin minúscula', () => {
    expect(validatePassword('PASSWORD1')).toEqual({ valid: false, message: 'Al menos una letra minúscula' });
  });

  it('rechaza sin número', () => {
    expect(validatePassword('Password')).toEqual({ valid: false, message: 'Al menos un número' });
  });

  it('acepta contraseña válida', () => {
    expect(validatePassword('Password1')).toEqual({ valid: true });
  });
});
