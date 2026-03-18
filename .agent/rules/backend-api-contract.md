---
trigger: glob
description: REST API contract conventions (errors, pagination, naming)
globs: **/[Bb]ackend/src/**/*.ts
---

# Backend API Contract — REST Rule

- **Route naming**: Plural nouns (`/users`), sub-resources (`/users/:id/sessions`). Avoid verbs in paths; use HTTP methods.
- **Status codes**: `200/201/204` for success, `400` validation, `401` unauth, `403` forbidden, `404` not found, `409` conflict, `422` domain rule violations (if used consistently).
- **Response envelope**: Every response must include a top-level `message` (success + error). Prefer a consistent envelope:
  - Success: `{ message, data }` (or `{ message, data, meta }` for pagination)
  - Error: `{ message, code, details? }`
- **Error shape**: Standardize one JSON error format across the app; include `code`, `message`, and optional `details` (field errors). No raw exception strings.
- **Validation errors**: Return field-level errors predictably (key, reason). Keep messages actionable for clients.
- **Pagination**: Standardize on one approach per resource (cursor preferred). Response includes `items` + `nextCursor` (or equivalent).
- **Filtering/sorting**: Query params must be allowlisted and documented in Swagger. No arbitrary `sort=anyColumn` without allowlist.
- **Idempotency**: For payment/side-effect endpoints, support idempotency keys.
- **Versioning**: If you anticipate breaking changes, use route prefixing (`/v1`) or header versioning consistently.

## Success response (example)

```typescript
{
  "message": "User created",
  "data": { "id": "usr_123" }
}
```

## Error response (example)

```typescript
{
  "code": "VALIDATION_ERROR",
  "message": "Invalid request",
  "details": [{ "path": "email", "reason": "Invalid email" }]
}
```