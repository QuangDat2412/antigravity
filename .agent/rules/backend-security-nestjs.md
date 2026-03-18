---
trigger: glob
description: Security standards for NestJS backend (auth, env, hardening)
globs: **/[Bb]ackend/src/**/*.ts
---

# Backend Security — NestJS Rule

- **Env validation**: Validate all required env vars at startup (type + allowed values). Fail fast on boot; never default secrets.
- **Secrets**: Never log secrets (tokens, passwords, API keys). Never return secrets in responses. Store secrets only in env/secret manager.
- **AuthN/AuthZ**: Auth via guards; authorization is per-resource (ownership/roles) inside service/use-case, not only via route-level checks.
- **Input hardening**: Validate body/query/params (whitelist + forbid unknown). No dynamic `orderBy`/`select` from user input without an allowlist.
- **CORS**: Explicit allowlist for origins/methods/headers; avoid `*` in production.
- **Rate limiting**: Apply a global default; stricter for auth endpoints (login/register/otp) + sensitive reads.
- **HTTP hardening**: Set security headers (helmet or equivalent), disable `x-powered-by`, limit body size for uploads.
- **File uploads**: Validate MIME/type/size; store outside web root; generate random filenames; scan if required.
- **Error leakage**: Never leak stack traces or Prisma errors to clients in production.

## Authorization check (example)

```typescript
if (resource.userId !== actor.userId && !actor.roles.includes('admin')) {
  throw new ForbiddenException();
}
```