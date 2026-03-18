---
trigger: glob
description: Validation standards using class-validator + class-transformer (NestJS)
globs: **/[Bb]ackend/src/**/*.ts
---

# Backend Validation — class-validator Rule

- **Global pipe**: Enable `ValidationPipe` globally with:
  - `whitelist: true`
  - `forbidNonWhitelisted: true`
  - `transform: true`
  - `transformOptions: { enableImplicitConversion: false }` (prefer explicit `@Type`)
- **DTO-only validation**: Never validate raw `any`/plain objects in services. Validate at HTTP boundary (controller) via DTOs.
- **Optional fields**: Use `@IsOptional()` + validator (do not rely on `?` alone). Avoid accepting empty strings for optional fields unless explicitly allowed.
- **Nested objects/arrays**: Use `@ValidateNested()` + `@Type(() => ChildDto)`; for arrays also add `@IsArray()` and `@ValidateNested({ each: true })`.
- **Query/params**: Define Query DTOs (`ListUsersQueryDto`) for filters/sort/pagination. Parse numbers/booleans using `@Type(() => Number)` / `@Type(() => Boolean)`; do not trust `string` inputs.
- **Enums**: Use `@IsEnum(MyEnum)`; document allowed values in Swagger.
- **Dates**: Prefer ISO strings validated with `@IsISO8601()` unless you truly need `Date` objects.
- **Error output**: Ensure validation errors are mapped into your standardized error shape (see API contract rule).

## DTO examples

```typescript
export class ListUsersQueryDto {
  @IsOptional()
  @IsEmail()
  @ApiPropertyOptional({ example: 'a@b.com' })
  email?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ example: 20, minimum: 1 })
  limit?: number;
}
```

```typescript
export class CreateUserDto {
  @IsEmail()
  @ApiProperty({ example: 'a@b.com' })
  email!: string;

  @IsString()
  @MinLength(8)
  @ApiProperty({ minLength: 8 })
  password!: string;
}
```