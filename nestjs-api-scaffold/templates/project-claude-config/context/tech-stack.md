# Tech stack

## Core

| Package | Purpose | Why this choice |
|---|---|---|
| NestJS | Framework | Opinionated, modular, TypeScript-first. Execution pipeline (guards, interceptors, pipes, middleware, filters) keeps cross-cutting concerns organized. |
| TypeScript (strict) | Language | Catches bugs at compile time. `strict: true` in tsconfig. |
| Prisma | ORM + migrations | Type-safe database access, auto-generated client, declarative schema. |
| PostgreSQL | Database | Production-grade relational database. Prisma manages the schema. |

## Authentication & security

| Package | Purpose | Why this choice |
|---|---|---|
| Better Auth | Session-based auth | Built-in role support, simple API, works with Prisma out of the box. |
| Arcjet | Rate limiting / bot protection | Drop-in guard for NestJS. Protects auth and public endpoints. |
| Helmet | HTTP security headers | Standard Express middleware, one line in `main.ts`. |

## Validation & transformation

| Package | Purpose |
|---|---|
| class-validator | DTO validation decorators (`@IsString()`, `@IsNotEmpty()`, etc.) |
| class-transformer | DTO transformation (used by ValidationPipe) |
| @nestjs/config | Environment variable management with validation |

## Documentation

| Package | Purpose |
|---|---|
| @nestjs/swagger | Auto-generated OpenAPI docs from decorators |

## Testing

| Package | Purpose |
|---|---|
| Jest | Unit and integration tests (ships with Nest) |
| Supertest | HTTP e2e testing |
| @nestjs/testing | Test module builder for DI-aware tests |

## Dev tools

| Tool | Purpose |
|---|---|
| Nest CLI (`@nestjs/cli`) | Generate modules, controllers, services, guards, etc. |
| Prisma CLI | Migrations, seeding, studio |
| ESLint + Prettier | Code formatting (ships with Nest) |

## Integration rules for the agent

- **Do not add TypeORM, Sequelize, or Drizzle.** Prisma is the only ORM.
- **Do not add Passport.** Better Auth handles authentication. If Passport is explicitly requested by the user, follow the patterns in the skill's auth-patterns reference.
- **Do not add Express middleware directly.** Use NestJS middleware classes that implement `NestMiddleware`.
- **Do not install UI libraries.** This is an API project. No React, no templating.
- **Do not run long AI/ML tasks in request handlers.** If background processing is needed, use Bull/BullMQ queues (add only when explicitly requested).
