# __PROJECT_NAME__

Read every file in the `context/` folder **in order** before implementing anything:

1. [context/project-overview.md](context/project-overview.md) — what we're building, goals, features, scope, and success criteria
2. [context/tech-stack.md](context/tech-stack.md) — NestJS stack, dependencies, and integration choices
3. [context/architecture.md](context/architecture.md) — module boundaries, data flow, constraints, and invariants
4. [context/ai-workflow-rules.md](context/ai-workflow-rules.md) — how you behave when building (one feature at a time, spec-driven)
5. [context/progress-tracker.md](context/progress-tracker.md) — what's done, what's in progress, what's next

After every change, update the progress tracker.

## Project rules

- This is a NestJS project with TypeScript strict mode.
- Use the Nest CLI (`nest g`) to generate modules, controllers, services, guards, interceptors, pipes, middleware, and filters.
- Prisma is the only ORM. All database access goes through PrismaService.
- Controllers never contain business logic — they delegate to services.
- DTOs use class-validator decorators. ValidationPipe is applied globally.
- Every response is wrapped by TransformInterceptor: `{ statusCode, message, data }`.
- Guards use the `@Roles()` decorator and Reflector for role-based access.
- No secrets in source. Environment variables in `.env`, template in `.env.example`.
- Work on one feature unit at a time. Don't combine unrelated changes.
- Each feature gets a numbered spec in `context/feature-specs/`.
- Run `npm run build` after every change to verify TypeScript compiles.
- Run `npm run test` after every feature to catch regressions.

## Branch workflow

```
feature/* → dev → main
```

Create a `feature/<name>` branch for every change. PR into `dev`, then `dev` into `main`.
