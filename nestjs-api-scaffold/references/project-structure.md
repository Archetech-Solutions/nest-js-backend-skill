# NestJS project structure

## Base project (after `nest new` + house standard applied)

```
<project>/
├── src/
│   ├── main.ts                              # bootstrap: pipes, filters, interceptors, Swagger, CORS
│   ├── app.module.ts                        # root module imports all feature + infra modules
│   ├── app.controller.ts                    # health check endpoint (GET /)
│   ├── app.service.ts                       # root service (health status)
│   │
│   ├── common/                              # shared infrastructure (not a module)
│   │   ├── decorators/
│   │   │   ├── roles.decorator.ts           # @Roles('admin', 'participant')
│   │   │   ├── response-message.decorator.ts # @ResponseMessage('Custom success text')
│   │   │   └── current-user.decorator.ts    # @CurrentUser() param decorator
│   │   ├── filters/
│   │   │   └── all-exceptions.filter.ts     # global catch-all exception filter
│   │   ├── guards/
│   │   │   ├── auth.guard.ts                # session/token authentication
│   │   │   └── roles.guard.ts               # role-based authorization via @Roles()
│   │   ├── interceptors/
│   │   │   └── transform.interceptor.ts     # wraps responses in { statusCode, message, data }
│   │   └── middleware/
│   │       └── logging.middleware.ts         # request/response logging
│   │
│   ├── config/
│   │   └── env.validation.ts                # validate env vars at startup
│   │
│   └── database/
│       └── prisma/
│           ├── prisma.module.ts             # @Global() module exporting PrismaService
│           └── prisma.service.ts            # extends PrismaClient with lifecycle hooks
│
├── prisma/
│   ├── schema.prisma                        # data models
│   └── seed.ts                              # dev seed data
│
├── test/
│   ├── app.e2e-spec.ts
│   └── jest-e2e.json
│
├── .env.example                             # committed template
├── .gitignore
├── nest-cli.json
├── package.json
├── tsconfig.json                            # strict: true
├── tsconfig.build.json
└── README.md
```

## After adding a feature module (e.g., `hackathon`)

```
src/
├── hackathon/
│   ├── hackathon.module.ts                  # HackathonModule
│   ├── hackathon.controller.ts              # routes: /hackathons
│   ├── hackathon.service.ts                 # business logic + Prisma queries
│   ├── dto/
│   │   ├── create-hackathon.dto.ts          # class-validator decorated
│   │   └── update-hackathon.dto.ts          # PartialType(CreateHackathonDto)
│   └── entities/
│       └── hackathon.entity.ts              # TypeScript type mirroring Prisma model
```

## After adding auth module

```
src/
├── auth/
│   ├── auth.module.ts                       # AuthModule
│   ├── auth.controller.ts                   # /auth/login, /auth/logout, /auth/signup
│   ├── auth.service.ts                      # Better Auth integration
│   └── guards/
│       └── auth.guard.ts                    # (may also live in common/guards/)
```

## Module registration

Every feature module must be imported in `app.module.ts`:

```typescript
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UserModule,
    HackathonModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggingMiddleware).forRoutes('*');
  }
}
```

## Naming rules

- Folders: kebab-case (`hackathon-event/`)
- Files: kebab-case with dot-separated suffix (`hackathon.controller.ts`, `create-hackathon.dto.ts`)
- Classes: PascalCase with suffix (`HackathonController`, `CreateHackathonDto`)
- One class per file, file name matches class name in kebab-case
- Route paths: kebab-case, plural nouns (`/hackathons`, `/hackathon-events`)
- No barrel files (`index.ts`) unless a module explicitly re-exports
