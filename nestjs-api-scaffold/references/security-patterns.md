# Security patterns for NestJS

## Arcjet integration

Arcjet provides rate limiting, bot protection, and email validation as a security layer.

### Installation

```bash
npm install @arcjet/nest @arcjet/node
```

### Setup

```typescript
// src/app.module.ts
import { Module } from '@nestjs/common';
import { ArcjetModule } from '@arcjet/nest';

@Module({
  imports: [
    ArcjetModule.forRoot({
      key: process.env.ARCJET_KEY,
      rules: [],
    }),
    // ... other modules
  ],
})
export class AppModule {}
```

### Rate limiting guard

```typescript
// src/common/guards/rate-limit.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import arcjet, { tokenBucket } from '@arcjet/node';

const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [
    tokenBucket({
      mode: 'LIVE',
      refillRate: 10,
      interval: 60,
      capacity: 10,
    }),
  ],
});

@Injectable()
export class RateLimitGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const decision = await aj.protect(request);

    if (decision.isDenied()) {
      throw new HttpException('Too many requests', HttpStatus.TOO_MANY_REQUESTS);
    }
    return true;
  }
}
```

Apply per-controller or per-route:

```typescript
@Controller('auth')
@UseGuards(RateLimitGuard)
export class AuthController {
  // all routes in this controller are rate-limited
}
```

## Helmet

```bash
npm install helmet
```

```typescript
// src/main.ts
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(helmet());
  // ...
}
```

## CORS

```typescript
// src/main.ts
app.enableCors({
  origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true,
});
```

## API key middleware

For protecting routes that require an API key (server-to-server or external integrations):

```typescript
// src/common/middleware/api-key.middleware.ts
import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class ApiKeyMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const apiKey = req.headers['x-api-key'];
    if (!apiKey || apiKey !== process.env.API_KEY) {
      throw new UnauthorizedException('Invalid or missing API key');
    }
    next();
  }
}
```

Apply to specific routes in the module:

```typescript
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ApiKeyMiddleware)
      .forRoutes({ path: 'webhooks/*', method: RequestMethod.ALL });
  }
}
```

## Validation pipe (global)

The global ValidationPipe is the first line of defense against malformed input:

```typescript
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,         // strip properties not in the DTO
    forbidNonWhitelisted: true, // throw if unknown properties are sent
    transform: true,         // auto-transform payloads to DTO instances
  }),
);
```

- `whitelist: true` silently strips extra fields attackers might inject.
- `forbidNonWhitelisted: true` returns a 400 if any extra field is sent.
- `transform: true` converts plain objects to class instances so decorators work.

## Environment validation

Validate environment variables at startup so the app fails fast:

```typescript
// src/config/env.validation.ts
import { plainToInstance, Type } from 'class-transformer';
import { IsString, IsNumber, IsOptional, validateSync } from 'class-validator';

class EnvironmentVariables {
  @IsString()
  DATABASE_URL: string;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  PORT: number = 3000;

  @IsString()
  BETTER_AUTH_SECRET: string;

  @IsString()
  @IsOptional()
  ARCJET_KEY?: string;
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });
  if (errors.length > 0) {
    throw new Error(errors.toString());
  }
  return validatedConfig;
}
```

```typescript
// src/app.module.ts
import { ConfigModule } from '@nestjs/config';
import { validate } from './config/env.validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate,
    }),
  ],
})
export class AppModule {}
```

## Security checklist

- [ ] Helmet enabled in `main.ts`
- [ ] CORS configured with explicit allowed origins
- [ ] ValidationPipe global with whitelist + forbidNonWhitelisted
- [ ] Rate limiting on auth and public endpoints
- [ ] API keys for server-to-server routes
- [ ] Environment variables validated at startup
- [ ] No secrets in source (`.env` in `.gitignore`, `.env.example` committed)
- [ ] Auth guard on all non-public routes
- [ ] Role guard on admin-only routes
- [ ] Prisma `@@unique` constraints to prevent duplicate entries
