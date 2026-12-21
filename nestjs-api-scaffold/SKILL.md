---
name: nestjs-api-scaffold
description: Scaffold and extend NestJS TypeScript APIs in the house standard. Use when asked to create a new NestJS project or API "using the skill" / "in our standard", or to add a module, entity, authentication, database integration, guards, interceptors, or middleware to such a project. Also use as the coding standard when hand-writing code in these projects (naming, folders, module wiring, decorators, Prisma, CQRS patterns).
---

# NestJS API scaffold (house standard)

The reference documents in `references/` define the standard. Everything this skill generates follows NestJS conventions with TypeScript strict mode, Prisma ORM, and the execution pipeline fully wired.

## What a new project always contains

```
<Project>/
├── src/
│   ├── main.ts                          bootstrap, global pipes/interceptors/filters, Swagger
│   ├── app.module.ts                    root module, imports all feature modules
│   ├── common/
│   │   ├── decorators/                  custom decorators (ResponseMessage, Roles, CurrentUser)
│   │   ├── filters/                     global exception filter (AllExceptionsFilter)
│   │   ├── guards/                      auth guard, roles guard
│   │   ├── interceptors/                transform interceptor (wraps all responses)
│   │   ├── middleware/                   logging middleware, API key middleware
│   │   └── pipes/                       custom validation pipes (if needed beyond built-ins)
│   ├── config/
│   │   └── env.validation.ts            environment variable validation with Joi/class-validator
│   ├── database/
│   │   └── prisma/
│   │       ├── prisma.module.ts         PrismaModule (Global)
│   │       ├── prisma.service.ts        PrismaService extends PrismaClient, onModuleInit/onModuleDestroy
│   │       └── prisma.health.ts         Prisma health indicator (optional)
│   ├── auth/
│   │   ├── auth.module.ts               AuthModule wiring Better Auth or Passport
│   │   ├── auth.service.ts              session/token management
│   │   ├── auth.controller.ts           login/logout/signup endpoints
│   │   └── guards/
│   │       └── auth.guard.ts            route protection guard
│   └── <feature>/                       one folder per domain feature
│       ├── <feature>.module.ts
│       ├── <feature>.controller.ts
│       ├── <feature>.service.ts
│       ├── dto/
│       │   ├── create-<feature>.dto.ts  class-validator decorators
│       │   └── update-<feature>.dto.ts  PartialType(Create) or PickType
│       └── entities/
│           └── <feature>.entity.ts      TypeScript interface/type matching Prisma model
├── prisma/
│   ├── schema.prisma                    data models, relations, enums
│   ├── migrations/                      Prisma migration history
│   └── seed.ts                          seed script for dev data
├── test/
│   ├── app.e2e-spec.ts                  end-to-end test scaffold
│   └── jest-e2e.json                    e2e Jest config
├── .env                                 local env vars (never committed)
├── .env.example                         template with placeholders
├── nest-cli.json                        Nest CLI configuration
├── tsconfig.json                        TypeScript strict config
├── tsconfig.build.json                  build-only TS config
├── package.json                         dependencies and scripts
└── README.md                            setup and run instructions
```

The `common/` folder, Prisma module, and global pipeline (exception filter, transform interceptor, validation pipe) exist **before** any business feature is added.

## How to use

1. Get from the user: project name (kebab-case, e.g. `hackathon-api`), parent folder, database provider (Postgres default), and which features to scaffold. Ask only for what is missing.
2. Generate the project with the Nest CLI, then apply the house standard on top.
3. Add features with `nest g resource <name>` (generates module, controller, service, DTOs), then wire Prisma and write real domain logic following [references/coding-standards.md](references/coding-standards.md).
4. Create Prisma migrations with `npx prisma migrate dev --name <migration-name>`.

| Want | Command / Action |
|---|---|
| New project | `nest new <project-name> --strict --package-manager npm` then apply house standard (global pipes, filters, interceptors, Prisma module, auth module) |
| New feature module | `nest g resource <name> --no-spec` → generates module, controller, service, DTOs, then add Prisma integration |
| Prisma model | Add model to `prisma/schema.prisma`, run `npx prisma migrate dev --name add-<model>`, generate client |
| Guard | `nest g guard common/guards/<name> --flat` → implement `CanActivate` |
| Interceptor | `nest g interceptor common/interceptors/<name> --flat` → implement `NestInterceptor` |
| Middleware | `nest g middleware common/middleware/<name> --flat` → implement `NestMiddleware` |
| Filter | `nest g filter common/filters/<name> --flat` → implement `ExceptionFilter` |
| Pipe | `nest g pipe common/pipes/<name> --flat` → implement `PipeTransform` |

## NestJS execution pipeline

Requests flow through the pipeline in this exact order. Every layer has a single responsibility:

```
Request → Middleware → Guards → Interceptors (pre) → Pipes → Controller → Service → Interceptors (post) → Response
                                                                                          ↓ (on error)
                                                                              Exception Filters → Error Response
```

1. **Middleware** — runs first, has access to `req`, `res`, `next()`. Use for logging, API key checks, CORS. Same concept as Express middleware, structured the Nest way.
2. **Guards** — run after middleware, before the controller. Answer one question: should this request proceed? Return `true` to continue, `false` to reject. Have access to `ExecutionContext` (which controller, which handler, which decorators). Use for authentication and role-based authorization.
3. **Interceptors (pre)** — run before the controller handler executes. Can transform the request, add timing, or short-circuit. Use `Observable` with RxJS operators.
4. **Pipes** — run on each parameter before it reaches the handler. Two jobs: **transform** input to the right type, and **validate** it against DTOs. `ValidationPipe` with `class-validator` is the standard.
5. **Controller** — receives the validated, transformed request. Delegates to the service. Never contains business logic.
6. **Service** — contains all business logic and data access via Prisma. Injectable provider.
7. **Interceptors (post)** — run after the controller returns. Transform the response (e.g., wrap in `{ statusCode, message, data }`).
8. **Exception Filters** — catch any thrown exception and return a structured error response.

## Placeholders

Generated code holds no real credentials. The user supplies these.

| Placeholder | Where | Supplied by |
|---|---|---|
| `DATABASE_URL` | `.env` | User's Postgres connection string |
| `BETTER_AUTH_SECRET` | `.env` | User-generated secret for session signing |
| `ARCJET_KEY` | `.env` | Arcjet dashboard API key |
| `API_KEY` | `.env` | User-defined API key for middleware protection |
| `PORT` | `.env` (default `3000`) | User preference |

## Rules that are never broken

- **One module per feature.** Every feature lives in its own folder with its own module, controller, and service. The module registers the controller and providers, and exports the service if other modules need it.
- **Controllers never contain business logic.** Controllers delegate to services. A controller method reads params/body/query, calls the service, and returns the result. No database calls, no complex logic.
- **Services are `@Injectable()` providers.** All business logic and Prisma calls live in services. Services are `public` classes. Methods return typed data or throw NestJS HTTP exceptions (`NotFoundException`, `BadRequestException`, `ConflictException`, etc.).
- **DTOs use `class-validator` decorators.** Every create/update endpoint has a DTO class with validation decorators (`@IsString()`, `@IsNotEmpty()`, `@IsEmail()`, `@IsOptional()`, etc.). `ValidationPipe` is applied globally in `main.ts`.
- **Prisma is the only ORM.** No TypeORM, no Sequelize. PrismaService is a global provider registered in PrismaModule. All database access goes through Prisma Client.
- **Global pipeline is wired in `main.ts`.** ValidationPipe (whitelist + transform), AllExceptionsFilter, and TransformInterceptor are applied globally at bootstrap. No feature module re-registers them.
- **Consistent response shape.** Every successful response is wrapped by the TransformInterceptor: `{ statusCode: number, message: string, data: T }`. Error responses follow the same shape via the exception filter.
- **Guards use decorators for metadata.** Role-based guards read from `@Roles('admin')` decorator via `Reflector`. Auth guards check the session/token. Guards never call the database directly — they read metadata and request context.
- **No secrets in source.** `.env` holds placeholders, `.env.example` is committed as a template. Real values come from environment variables or a secrets manager.
- **Strict TypeScript.** `strict: true` in `tsconfig.json`. No `any` types except where NestJS generics require it (e.g., `ExecutionContext`). Every function has explicit return types.
- **Nest CLI for generation.** Always use `nest g` to generate modules, controllers, services, guards, interceptors, pipes, middleware, and filters. Never create these files by hand.
- **Each Prisma model gets an entity type.** For every model in `schema.prisma`, there is a corresponding TypeScript type/interface in `entities/` that mirrors the shape. This keeps the domain layer decoupled from Prisma's generated types when needed.

## Tech stack

| Tool | Purpose | Docs |
|---|---|---|
| NestJS | Framework | https://docs.nestjs.com/ |
| Prisma | ORM + migrations | https://www.prisma.io/docs |
| Better Auth | Session-based authentication + roles | https://www.better-auth.com/docs |
| Arcjet | Rate limiting, bot protection, security | https://docs.arcjet.com/ |
| class-validator | DTO validation decorators | https://github.com/typestack/class-validator |
| class-transformer | DTO transformation | https://github.com/typestack/class-transformer |
| @nestjs/swagger | OpenAPI / Swagger docs | https://docs.nestjs.com/openapi/introduction |
| @nestjs/config | Environment configuration | https://docs.nestjs.com/techniques/configuration |

## References

- [references/coding-standards.md](references/coding-standards.md) — per-layer rules with code examples (module, controller, service, DTO, guard, interceptor, middleware, filter, pipe, decorator)
- [references/project-structure.md](references/project-structure.md) — full file trees, naming conventions, and module organization
- [references/prisma-patterns.md](references/prisma-patterns.md) — schema design, PrismaService setup, migrations, seeding, relations, and common query patterns
- [references/auth-patterns.md](references/auth-patterns.md) — Better Auth integration, session management, role-based access, and guard implementation
- [references/security-patterns.md](references/security-patterns.md) — Arcjet rate limiting, API key middleware, helmet, CORS, and security best practices

## Project context templates

After scaffolding a new project, copy the `templates/project-claude-config/` folder into the project root to set up the agent context system:

```
cp -r templates/project-claude-config/* <Project>/
```

This creates a `CLAUDE.md` and `context/` folder with:
- **project-overview.md** — goals, features, scope, success criteria (fill in per project)
- **tech-stack.md** — NestJS stack decisions with integration rules for the agent
- **architecture.md** — module structure, data flow, constraints, invariants
- **ai-workflow-rules.md** — spec-driven workflow: one feature at a time, numbered specs
- **progress-tracker.md** — tracks what's done, in progress, and next (the agent updates this after every change)
- **feature-specs/00-template.md** — template for numbered feature specs

Replace `__PROJECT_NAME__` in `CLAUDE.md` and `project-overview.md` with the actual project name. Fill in the project-specific sections (goals, features, scope, success criteria) before the agent starts building.

## Maintaining the skill

The reference documents encode the patterns. When NestJS or dependencies release breaking changes:
1. Update the reference docs with the new patterns.
2. Generate a fresh project with `nest new`, apply the house standard, verify `npm run build` and `npm run test` pass, and **start the dev server** to catch DI errors the compiler misses.
3. Test each `nest g resource` generation to ensure the wiring is correct.
