const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { registerUser, loginUser } = require('../../src/services/authService');
const { database } = require('../../src/storage/database');
const { ValidationError, UnauthorizedError } = require('../../src/utils/errors');

describe('auth service', () => {
  test('registration hashes password', () => {
    const user = registerUser({ email: 'alice@example.com', password: 'StrongPass!123', role: 'viewer' });
    const stored = database.users.get(user.id);
    expect(stored.passwordHash).not.toBe('StrongPass!123');
    expect(bcrypt.compareSync('StrongPass!123', stored.passwordHash)).toBe(true);
  });

  test('duplicate email rejected', () => {
    registerUser({ email: 'alice@example.com', password: 'StrongPass!123', role: 'viewer' });
    expect(() =>
      registerUser({ email: 'alice@example.com', password: 'AnotherStrong!123', role: 'viewer' })
    ).toThrow(ValidationError);
  });

  test('weak password rejected', () => {
    expect(() => registerUser({ email: 'alice@example.com', password: 'weak', role: 'viewer' })).toThrow(
      ValidationError
    );
  });

  test('login returns JWT', () => {
    registerUser({ email: 'alice@example.com', password: 'StrongPass!123', role: 'viewer' });
    const session = loginUser({ email: 'alice@example.com', password: 'StrongPass!123' });
    expect(session.token).toBeTruthy();
    const payload = jwt.decode(session.token);
    expect(payload.email).toBe('alice@example.com');
  });

  test('invalid login rejected', () => {
    registerUser({ email: 'alice@example.com', password: 'StrongPass!123', role: 'viewer' });
    expect(() => loginUser({ email: 'alice@example.com', password: 'WrongPass!123' })).toThrow(UnauthorizedError);
  });
});
