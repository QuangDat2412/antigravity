---
trigger: glob
description: Backend repo structure and naming for NestJS + Prisma
globs: **/[Bb]ackend/src/**/*.ts
---

# Backend Repo Structure — NestJS Rule

- **Modules by domain**: `src/modules/<domain>/` owns controller/service/dto + domain types. Avoid “shared dumping ground”.
- **DTOs**: Keep in `dto/` and name by verb + resource (`CreateUserDto`, `UpdateUserDto`, `ListUsersQueryDto`).
- **HTTP boundary**: Controllers map HTTP → DTO → service; services return domain/app DTOs (not Prisma types).
- **Prisma isolation**: Centralize Prisma in `src/database/prisma.service.ts` and repositories (e.g. `src/modules/users/users.repo.ts`). Do not spread `PrismaClient` usage everywhere.
- **Types**: Do not export Prisma model types to the API layer. Define response types/DTOs explicitly.
- **Files**: Prefer `kebab-case` for file names, `PascalCase` for classes. Keep barrel exports minimal to avoid circular deps.
- **Cross-module calls**: Depend on exported services/repositories; no deep importing internal files across modules.

## Suggested layout

```typescript
src/
  modules/
    users/
      users.module.ts
      users.controller.ts
      users.service.ts
      dto/
      users.repo.ts
  database/
    prisma.service.ts
```