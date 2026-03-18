---
trigger: glob
description: Senior backend standards for NestJS (REST) + Prisma
globs: **/[Bb]ackend/src/**/*.ts
---

# NestJS Backend — Senior Rule (REST + Prisma)

- **Architecture**: Keep controllers thin (HTTP in/out only). Put business logic in services/use-cases. No `prisma.*` calls in controllers.
- **Modules**: Each domain module owns its controller/service/dto; avoid “god modules”. Prefer explicit exports over deep imports.
- **DTO + validation**: Use `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`. DTOs must validate all untrusted input (body/query/params).
- **Swagger required**: Every endpoint must define Swagger metadata (`@ApiTags` on controller, `@ApiOperation` + `@ApiResponse`/`@ApiOkResponse`/`@ApiCreatedResponse` on handlers). DTOs must annotate fields with `@ApiProperty`/`@ApiPropertyOptional` (and enums/examples where helpful).
- **Error handling**: Use Nest `HttpException` (or typed domain errors mapped via an exception filter). Never leak raw Prisma errors to clients.
- **Prisma access**: Centralize in a `PrismaService` + domain repositories. Use `select`/`include` intentionally; avoid overfetching.
- **Transactions**: If multiple writes must be atomic, wrap in `prisma.$transaction` and keep the callback small and deterministic.
- **Security**: AuthN/AuthZ via guards; never trust `req.user` shape without typing. Do not pass client-provided IDs directly into queries without authorization checks.
- **Logging**: Use structured logs (request id, user id, route, latency). No `console.*` in app code.

## Controller shape (example)

```typescript
@ApiTags('users')
@Post()
@ApiOperation({ summary: 'Create user' })
@ApiCreatedResponse({ description: 'Created' })
create(@Body() dto: CreateUserDto) {
  return this.usersService.create(dto);
}
```

## Service shape (example)

```typescript
async create(dto: CreateUserDto) {
  return this.usersRepo.create(dto);
}
```