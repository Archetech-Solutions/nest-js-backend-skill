# Skill architecture

## Repository layout

```
nestjs-skill/
├── AGENTS.md                    agent instructions (read first)
├── CLAUDE.md                    points to AGENTS.md
├── README.md                    install & usage for humans
├── install.ps1                  cross-agent installer
├── context/                     agent context files
│   ├── project-overview.md
│   ├── architecture.md          this file
│   ├── code-standards.md
│   ├── ai-workflow-rules.md
│   ├── progress-tracker.md
│   └── feature-specs/           numbered specs for planned work
└── nestjs-api-scaffold/         the skill itself
    ├── SKILL.md                 main skill document (agent reads this)
    └── references/              detailed reference docs
        ├── coding-standards.md  per-layer code examples
        ├── project-structure.md file trees and naming
        ├── prisma-patterns.md   ORM, schema, migrations, queries
        ├── auth-patterns.md     Better Auth, guards, roles
        └── security-patterns.md Arcjet, helmet, CORS, validation
```

## How it works

1. The agent loads `SKILL.md` as its primary instruction set.
2. `SKILL.md` links to files in `references/` for detailed patterns.
3. The agent reads the relevant reference when it needs code examples or conventions.
4. All generated code follows the patterns in these documents.

## Design decisions

- **No code templates or generators.** The skill is documentation-only. The agent uses the Nest CLI (`nest g`) and writes code following the reference patterns. This avoids version drift between templates and the actual NestJS framework.
- **Prisma over TypeORM.** Prisma's type safety and migration system align better with TypeScript-first development. One ORM, no choice paralysis.
- **Better Auth over Passport.** Session-based auth with built-in role support is simpler for most APIs. Passport is documented as an alternative.
- **Global pipeline in main.ts.** ValidationPipe, AllExceptionsFilter, and TransformInterceptor are applied once at bootstrap, not per-module. This guarantees consistency across all routes.
