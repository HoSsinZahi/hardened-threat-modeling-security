# Harden Threat Modeling for Security - Day 24 Engineer

Production-style CommonJS Node.js API for hardened threat modeling, security control validation, gate enforcement, mitigation tracking, audit logging, and readiness reporting.

## Setup

```bash
npm install
npm test
npm start
```

## Scripts

- `npm start` - run the API
- `npm dev` - run the API
- `npm test` - run Jest and Supertest
- `npm demo` - run the end-to-end solve workflow

## Architecture

- `src/app.js` wires Express, Helmet, rate limiting, routes, and error handling.
- `src/routes/` defines HTTP endpoints.
- `src/services/` contains business logic.
- `src/storage/` holds the in-memory data store.
- `src/middleware/` contains auth, validation, and error handling.
- `src/utils/` contains validators, hashing, JWT helpers, and fingerprints.

## Hardening Strategy

- Strong password policy with bcrypt hashing.
- JWT-based authentication and role authorization.
- Request validation and normalization for threat model intake.
- STRIDE and abuse-case generation for threat discovery.
- Required control validation for hardening checks.
- Gate enforcement for critical findings, reviewer approval, and required controls.
- Mitigation lifecycle enforcement with invalid transition rejection.
- Audit logging for security-relevant events.
- Secure headers and rate limiting at the API layer.

## API

### Public

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`

### Authenticated

- `POST /models`
- `GET /models`
- `POST /models/:id/analyze`
- `GET /models/:id/report`
- `POST /models/:id/gates`
- `POST /findings/:id/mitigations`
- `GET /audit`

## Safety Notes

- Storage is in-memory only; all data is lost on restart.
- JWT secret should be set in production.
- This project is designed for internal security workflows, not for direct exposure without proper environment hardening.

## Production Considerations

- Back the in-memory store with a persistent database.
- Move JWT secret and operational settings to environment variables.
- Add request schema validation and persistence transactions.
- Stream audit events to an immutable log target.
- Add observability, metrics, and alerting.
- Run behind a hardened reverse proxy with TLS.

## Tests

The suite covers:

- registration hashing
- duplicate email rejection
- weak password rejection
- login success and failure
- token and role authorization
- model validation and fingerprinting
- STRIDE and abuse-case generation
- control validation
- gate evaluation
- mitigation lifecycle enforcement
- audit logging
- report generation
- solve workflow
