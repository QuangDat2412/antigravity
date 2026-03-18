---
trigger: glob
description: Authentication via JWT (NestJS + Passport) conventions
globs: **/[Bb]ackend/src/**/*.ts
---

# Backend Auth — JWT Rule

- **JWT standard**: All authenticated APIs must use JWT (Bearer token) with `@nestjs/passport` + `passport-jwt`.
- **Guards**: Protect routes via `JwtAuthGuard` (and role/policy guards on top). Do not manually parse tokens in controllers/services.
- **Swagger**: Endpoints requiring auth must include `@ApiBearerAuth()` (and the app must define the bearer scheme once in Swagger setup).
- **Payload**: Keep JWT payload minimal (e.g. `sub`, `role`/`roles`, `iat`, `exp`). Never include secrets or mutable PII.
- **Access vs refresh**:
  - Access token: short TTL.
  - Refresh token: longer TTL; rotate on use if possible.
  - Store refresh tokens hashed (server-side) and support revocation.
- **Transport**: Prefer `Authorization: Bearer <token>` for access tokens. If using cookies, they must be `HttpOnly`, `Secure`, `SameSite` with CSRF considerations.
- **Errors**: `401` for missing/invalid token; `403` for authenticated but forbidden.

## Controller auth annotation (example)

```typescript
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Get('me')
me(@Req() req: AuthenticatedRequest) {
  return this.usersService.me(req.user);
}
```