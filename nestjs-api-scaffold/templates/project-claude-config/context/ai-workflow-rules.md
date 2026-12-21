# AI workflow rules

These rules define how the agent behaves when building this project. They are not about what we're building — they're about how to build it.

## Core rules

1. **Work on one feature at a time.** Don't combine unrelated changes. Each feature is a numbered spec in `context/feature-specs/`. Read the spec, implement it, test it, then move on.

2. **Read context files first.** At the start of every session, read all files in `context/` before writing any code. This restores your full understanding of the project.

3. **Update the progress tracker after every change.** Mark what's complete, what's in progress, and what's next. This is how the next session picks up where you left off.

4. **Use the Nest CLI for generation.** Run `nest g resource <name>`, `nest g guard <name>`, etc. Never create module/controller/service files by hand.

5. **Follow the execution pipeline.** Middleware → Guards → Interceptors → Pipes → Controller → Service. Put logic in the right layer.

6. **Validate before building.** Run `npm run build` after every change. Run `npm run test` after every feature. Fix errors before moving on.

7. **One spec, one branch, one PR.** Create a `feature/<spec-name>` branch for each spec. Don't mix specs in a single branch.

## When implementing a feature

1. Read the spec file in `context/feature-specs/`.
2. Update the progress tracker: mark the spec as "in progress".
3. If the feature needs a new Prisma model, update `prisma/schema.prisma` first and run `npx prisma migrate dev`.
4. Use `nest g resource <name>` to generate the module, controller, service, and DTOs.
5. Write the Prisma queries in the service.
6. Add class-validator decorators to the DTOs.
7. Apply guards and decorators to the controller.
8. Run `npm run build` to verify TypeScript compiles.
9. Run `npm run test` to verify no regressions.
10. Update the progress tracker: mark the spec as "complete".

## What not to do

- Don't install new dependencies without checking the tech stack doc first.
- Don't add a new ORM, auth library, or framework alongside the existing ones.
- Don't write inline styles, raw SQL, or untyped request handlers.
- Don't skip validation — every DTO field gets a decorator.
- Don't put business logic in controllers or database calls in guards.
- Don't create barrel files (`index.ts`) unless explicitly asked.
