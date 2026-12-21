# Progress tracker

## Completed

| # | Spec | Date | Notes |
|---|---|---|---|
| 01 | Initial skill creation | 2026-12-21 | SKILL.md, all references, install script, README |

## In progress

None.

## Planned

| # | Spec | Priority | Notes |
|---|---|---|---|
| 02 | Testing patterns reference | High | Add references/testing-patterns.md covering unit tests, e2e tests, and test utilities |
| 03 | Swagger/OpenAPI patterns | Medium | Detailed OpenAPI decorator patterns and API documentation standards |
| 04 | WebSocket patterns | Low | NestJS gateway patterns for real-time features |
| 05 | Microservices patterns | Low | NestJS microservices with Redis/RabbitMQ transport |

## Decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-21 | Prisma over TypeORM | Type safety, migration system, TypeScript-first |
| 2026-12-21 | Better Auth over Passport | Simpler session-based auth with built-in roles |
| 2026-12-21 | No code templates | Documentation-only skill avoids version drift with NestJS |
| 2026-12-21 | Global pipeline in main.ts | Consistency over per-module configuration |
