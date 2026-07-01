const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { database } = require('../storage/database');
const { createId } = require('../utils/id');
const { isEmail, validateStrongPassword, normalizeString } = require('../utils/validators');
const { ValidationError, UnauthorizedError, ForbiddenError } = require('../utils/errors');
const { recordAuditEvent } = require('./auditService');
const { roles } = require('../config/constants');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

function registerUser({ email, password, role }) {
  const normalizedEmail = normalizeString(email).toLowerCase();
  if (!isEmail(normalizedEmail)) {
    throw new ValidationError('Invalid email');
  }
  if (!validateStrongPassword(password)) {
    throw new ValidationError('Password does not meet strength requirements');
  }
  const normalizedRole = normalizeString(role || 'viewer');
  if (!roles.includes(normalizedRole)) {
    throw new ValidationError('Invalid role');
  }
  if (database.usersByEmail.has(normalizedEmail)) {
    throw new ValidationError('Email already registered');
  }
  const saltRounds = 10;
  const passwordHash = bcrypt.hashSync(password, saltRounds);
  const user = {
    id: createId('user'),
    email: normalizedEmail,
    passwordHash,
    role: normalizedRole,
    createdAt: new Date().toISOString()
  };
  database.users.set(user.id, user);
  database.usersByEmail.set(normalizedEmail, user);
  recordAuditEvent('user_registered', { id: user.id, role: user.role }, { email: user.email });
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt
  };
}

function loginUser({ email, password }) {
  const normalizedEmail = normalizeString(email).toLowerCase();
  const user = database.usersByEmail.get(normalizedEmail);
  if (!user) {
    recordAuditEvent('login_failed', null, { email: normalizedEmail });
    throw new UnauthorizedError('Invalid credentials');
  }
  const passwordOk = bcrypt.compareSync(password, user.passwordHash);
  if (!passwordOk) {
    recordAuditEvent('login_failed', { id: user.id, role: user.role }, { email: normalizedEmail });
    throw new UnauthorizedError('Invalid credentials');
  }
  const token = jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
  recordAuditEvent('login_success', { id: user.id, role: user.role }, { email: user.email });
  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role
    }
  };
}

function verifyJwt(token) {
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = database.users.get(payload.sub);
    if (!user) {
      throw new UnauthorizedError('Invalid token');
    }
    return {
      id: user.id,
      email: user.email,
      role: user.role
    };
  } catch (error) {
    throw new UnauthorizedError('Invalid token');
  }
}

function requireRole(user, allowedRoles) {
  if (!user) {
    throw new UnauthorizedError('Missing token');
  }
  if (user.role === 'admin') {
    return true;
  }
  if (!allowedRoles.includes(user.role)) {
    throw new ForbiddenError('Forbidden');
  }
  return true;
}

module.exports = {
  registerUser,
  loginUser,
  verifyJwt,
  requireRole
};
