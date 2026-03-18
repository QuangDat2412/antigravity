---
trigger: glob
description: Prisma schema, migrations, and query conventions
globs: **/[Bb]ackend/prisma/**/*
---

# Prisma — Senior Rule

- **Schema changes**: Prefer additive changes first (nullable/new columns, backfills) before making breaking changes.
- **Migrations**: Treat migrations as code review artifacts; never edit applied migrations in shared environments.
- **Naming**: Use consistent model/field naming; avoid ambiguous `data`, `value`, `meta` fields without a clear domain meaning.
- **Indexes/constraints**: Add `@unique`, `@@unique`, and `@@index` intentionally for query patterns; keep constraints close to the schema.
- **Relations**: Be explicit about `onDelete` behavior. Avoid accidental cascade deletes.
- **Query hygiene**: Use `select` to limit columns; avoid returning secrets (password hashes, tokens) by default.
- **Pagination**: Prefer cursor pagination (`cursor` + `take` + `skip: 1`) for large tables; order by stable, indexed columns.
- **Transactions**: Use `$transaction` for multi-step integrity; avoid long-running transactions (no external calls inside).

## Cursor pagination (example)

```typescript
const page = await prisma.user.findMany({
  take: 20,
  skip: cursor ? 1 : 0,
  cursor: cursor ? { id: cursor } : undefined,
  orderBy: { id: 'asc' },
  select: { id: true, email: true, createdAt: true },
});
```