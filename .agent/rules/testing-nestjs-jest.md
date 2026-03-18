---
trigger: glob
description: Testing conventions for NestJS (Jest) + supertest
globs: **/[Bb]ackend/**/*.spec.ts
---

# Testing — NestJS + Jest Rule

- **Unit tests**: Prefer testing services/use-cases with mocked dependencies (repositories, external clients). Avoid spinning up Nest app for pure logic.
- **E2E tests**: Use `@nestjs/testing` to create the app + `supertest` for HTTP. Seed data via repositories (or Prisma) and clean up deterministically.
- **Assertions**: Assert on public contract (status code, response shape); avoid snapshotting large payloads by default.
- **DB isolation**: No shared state across tests. Use transactions per test or a reset strategy (truncate + reseed) that is fast and reliable.
- **Time**: Freeze time when testing time-sensitive logic.
- **Coverage**: Focus on edge cases: authz checks, validation errors, uniqueness, not-found, and concurrency/transactions.

## E2E shape (example)

```typescript
await request(app.getHttpServer())
  .post('/users')
  .send({ email: 'a@b.com', password: 'secret123' })
  .expect(201);
```