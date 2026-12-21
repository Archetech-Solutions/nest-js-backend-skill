# Architecture

## Module structure

```
Request → Middleware → Guards → Interceptors (pre) → Pipes → Controller → Service → Interceptors (post) → Response
                                                                                          ↓ (on error)
                                                                              Exception Filters → Error Response
```

Every feature is a self-contained module with its own controller, service, and DTOs. The module registers these with NestJS and is imported in `app.module.ts`.

```
src/
├── common/          # shared infrastructure (guards, interceptors, filters, decorators, middleware)
├── config/          # environment validation
├── database/prisma/ # PrismaModule (global), PrismaService
├── auth/            # AuthModule (Better Auth integration)
└── <feature>/       # one folder per domain feature
    ├── <feature>.module.ts
    ├── <feature>.controller.ts
    ├── <feature>.service.ts
    ├── dto/
    └── entities/
```

## Data flow

1. **Request arrives** → LoggingMiddleware logs method, URL, timing.
2. **AuthGuard** checks session via Better Auth. Attaches `request.user`.
3. **RolesGuard** reads `@Roles()` metadata via Reflector. Rejects if role doesn't match.
4. **ValidationPipe** validates and transforms the request body/params against the DTO.
5. **Controller** receives clean, typed input. Delegates to the service.
6. **Service** runs business logic, calls Prisma for data access. Throws NestJS HTTP exceptions on failure.
7. **TransformInterceptor** wraps the response in `{ statusCode, message, data }`.
8. **AllExceptionsFilter** catches any unhandled error and returns `{ statusCode, message, timestamp, path }`.

## Constraints

- Controllers never import Prisma or call the database directly.
- Services are the only layer that talks to the database.
- Guards never call the database — they read request context and decorator metadata.
- Middleware runs before the NestJS execution context exists, so it has no access to decorators or route metadata.
- Global pipeline (ValidationPipe, AllExceptionsFilter, TransformInterceptor) is registered once in `main.ts`, never per-module.

## Invariants (rules the system must never violate)

- Every endpoint returns the standard response shape (`{ statusCode, message, data }` for success, `{ statusCode, message, timestamp, path }` for errors).
- Auth and ownership are enforced at every mutation boundary — no unprotected write endpoints.
- Request handlers do not run long-lived tasks. If needed, offload to a background queue.
- No raw SQL. All queries go through Prisma Client.
- Environment variables are validated at startup — the app fails fast if a required var is missing.
- Prisma schema is the single source of truth for the database. No manual DDL.

## Database

- **Provider:** PostgreSQL
- **ORM:** Prisma
- **Schema location:** `prisma/schema.prisma`
- **Migrations:** `npx prisma migrate dev --name <name>`
- **Naming:** Models are PascalCase singular, tables are snake_case plural (via `@@map`), columns are camelCase in code / snake_case in DB (via `@map`).
