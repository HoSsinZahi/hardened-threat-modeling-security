const jwt = require('jsonwebtoken');
const { UnauthorizedError, ForbiddenError } = require('../utils/errors');
const { database } = require('../storage/database');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return next(new UnauthorizedError('Missing token'));
  }
  try {
    const payload = jwt.verify(match[1], JWT_SECRET);
    const user = database.users.get(payload.sub);
    if (!user) {
      return next(new UnauthorizedError('Invalid token'));
    }
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role
    };
    next();
  } catch (error) {
    next(new UnauthorizedError('Invalid token'));
  }
}

function authorizeRoles(...roles) {
  return function roleGuard(req, res, next) {
    if (!req.user) {
      return next(new UnauthorizedError('Missing token'));
    }
    if (!roles.includes(req.user.role) && req.user.role !== 'admin') {
      return next(new ForbiddenError('Forbidden'));
    }
    next();
  };
}

module.exports = {
  authenticate,
  authorizeRoles
};
