# NestJS coding standards

## Modules

Every feature gets its own module. The module file wires the controller and providers together and registers them with Nest.

```typescript
// src/hackathon/hackathon.module.ts
import { Module } from '@nestjs/common';
import { HackathonController } from './hackathon.controller';
import { HackathonService } from './hackathon.service';

@Module({
  controllers: [HackathonController],
  providers: [HackathonService],
  exports: [HackathonService], // only if other modules need this service
})
export class HackathonModule {}
```

- One module per feature folder.
- Import the module in `app.module.ts` to register it.
- Use `exports` only when another module depends on this service.
- Use `forRoot()` / `forRootAsync()` for configurable modules (database, auth).

## Controllers

Controllers handle incoming requests and return responses. They delegate all business logic to services.

```typescript
// src/hackathon/hackathon.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { HackathonService } from './hackathon.service';
import { CreateHackathonDto } from './dto/create-hackathon.dto';
import { UpdateHackathonDto } from './dto/update-hackathon.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { ResponseMessage } from '../common/decorators/response-message.decorator';

@Controller('hackathons')
@UseGuards(AuthGuard)
export class HackathonController {
  constructor(private readonly hackathonService: HackathonService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ResponseMessage('Hackathon created successfully')
  create(@Body() createHackathonDto: CreateHackathonDto) {
    return this.hackathonService.create(createHackathonDto);
  }

  @Get()
  @ResponseMessage('Hackathons retrieved successfully')
  findAll() {
    return this.hackathonService.findAll();
  }

  @Get(':id')
  @ResponseMessage('Hackathon retrieved successfully')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.hackathonService.findOne(id);
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @ResponseMessage('Hackathon updated successfully')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateHackathonDto: UpdateHackathonDto,
  ) {
    return this.hackathonService.update(id, updateHackathonDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ResponseMessage('Hackathon deleted successfully')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.hackathonService.remove(id);
  }
}
```

Rules:
- Use `ParseIntPipe`, `ParseUUIDPipe` etc. for parameter transformation.
- Apply guards at controller level for shared auth, method level for role-specific.
- Use `@ResponseMessage()` for custom success messages in the transform interceptor.
- Never import Prisma or call the database directly.
- Group related endpoints in one controller. One controller per feature.
- Use `@HttpCode()` to override default status codes (e.g., 204 for DELETE).

## Services

Services contain all business logic and are the only layer that talks to the database via Prisma.

```typescript
// src/hackathon/hackathon.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma/prisma.service';
import { CreateHackathonDto } from './dto/create-hackathon.dto';
import { UpdateHackathonDto } from './dto/update-hackathon.dto';

@Injectable()
export class HackathonService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateHackathonDto) {
    return this.prisma.hackathon.create({ data: dto });
  }

  async findAll() {
    return this.prisma.hackathon.findMany({
      include: { participants: true },
    });
  }

  async findOne(id: number) {
    const hackathon = await this.prisma.hackathon.findUnique({
      where: { id },
      include: { participants: true },
    });
    if (!hackathon) {
      throw new NotFoundException(`Hackathon with ID ${id} not found`);
    }
    return hackathon;
  }

  async update(id: number, dto: UpdateHackathonDto) {
    await this.findOne(id); // throws if not found
    return this.prisma.hackathon.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.hackathon.delete({ where: { id } });
  }

  async join(hackathonId: number, userId: string) {
    const hackathon = await this.findOne(hackathonId);
    if (!hackathon.isActive) {
      throw new ConflictException('This hackathon is not accepting participants');
    }
    return this.prisma.hackathonParticipant.create({
      data: { hackathonId, userId },
    });
  }
}
```

Rules:
- Always `@Injectable()`.
- Inject `PrismaService` via constructor.
- Throw NestJS HTTP exceptions for business failures: `NotFoundException`, `BadRequestException`, `ConflictException`, `ForbiddenException`, `UnauthorizedException`.
- Return typed data, never raw Prisma responses when the shape needs transformation.
- Reuse lookup methods (e.g., `findOne`) internally to avoid duplicating not-found checks.
- All methods are `async` when they perform database operations.

## DTOs (Data Transfer Objects)

DTOs validate incoming request data using `class-validator` decorators.

```typescript
// src/hackathon/dto/create-hackathon.dto.ts
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsDateString,
  MaxLength,
} from 'class-validator';

export class CreateHackathonDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
```

```typescript
// src/hackathon/dto/update-hackathon.dto.ts
import { PartialType } from '@nestjs/swagger';
import { CreateHackathonDto } from './create-hackathon.dto';

export class UpdateHackathonDto extends PartialType(CreateHackathonDto) {}
```

Rules:
- One DTO file per operation (create, update). Update extends `PartialType(Create)`.
- Every field has at least one validator decorator.
- Use `@IsOptional()` for nullable fields.
- Import `PartialType` from `@nestjs/swagger` (not `@nestjs/mapped-types`) when using Swagger.
- Never use raw `any` or untyped request bodies in controllers.

## Guards

Guards decide whether a request should proceed based on authentication and authorization.

```typescript
// src/common/guards/auth.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from '../../auth/auth.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const session = await this.authService.getSession(request);
    if (!session) {
      throw new UnauthorizedException('Authentication required');
    }
    request.user = session.user;
    return true;
  }
}
```

```typescript
// src/common/guards/roles.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles) {
      return true;
    }
    const { user } = context.switchToHttp().getRequest();
    if (!requiredRoles.includes(user.role)) {
      throw new ForbiddenException('Insufficient permissions');
    }
    return true;
  }
}
```

## Interceptors

Interceptors wrap route handlers. The transform interceptor standardizes every response.

```typescript
// src/common/interceptors/transform.interceptor.ts
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RESPONSE_MESSAGE_KEY } from '../decorators/response-message.decorator';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T> {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const message =
      this.reflector.get<string>(RESPONSE_MESSAGE_KEY, context.getHandler()) ??
      'Success';
    const statusCode = context.switchToHttp().getResponse().statusCode;

    return next.handle().pipe(
      map((data) => ({
        statusCode,
        message,
        data,
      })),
    );
  }
}
```

## Middleware

Middleware runs before guards. Use for cross-cutting concerns like logging and API key validation.

```typescript
// src/common/middleware/logging.middleware.ts
import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction): void {
    const { method, originalUrl } = req;
    const start = Date.now();

    res.on('finish', () => {
      const duration = Date.now() - start;
      this.logger.log(`${method} ${originalUrl} ${res.statusCode} ${duration}ms`);
    });

    next();
  }
}
```

Apply middleware in the module:

```typescript
// src/app.module.ts
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggingMiddleware).forRoutes('*');
  }
}
```

## Exception Filters

The global exception filter catches all errors and returns consistent error responses.

```typescript
// src/common/filters/all-exceptions.filter.ts
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? exception.message
        : 'Internal server error';

    this.logger.error(
      `${request.method} ${request.url} ${status}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
```

## Custom decorators

```typescript
// src/common/decorators/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
```

```typescript
// src/common/decorators/response-message.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const RESPONSE_MESSAGE_KEY = 'responseMessage';
export const ResponseMessage = (message: string) =>
  SetMetadata(RESPONSE_MESSAGE_KEY, message);
```

```typescript
// src/common/decorators/current-user.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return data ? request.user?.[data] : request.user;
  },
);
```

## Bootstrap (`main.ts`)

```typescript
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { Reflector } from '@nestjs/core';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Global transform interceptor
  const reflector = app.get(Reflector);
  app.useGlobalInterceptors(new TransformInterceptor(reflector));

  // CORS
  app.enableCors();

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('API')
    .setDescription('API documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
}
bootstrap();
```

## Naming conventions

| Item | Convention | Example |
|---|---|---|
| Folder | kebab-case | `hackathon-event/` |
| Module | PascalCase + `Module` | `HackathonModule` |
| Controller | PascalCase + `Controller` | `HackathonController` |
| Service | PascalCase + `Service` | `HackathonService` |
| DTO | PascalCase + `Dto` | `CreateHackathonDto` |
| Guard | PascalCase + `Guard` | `RolesGuard` |
| Interceptor | PascalCase + `Interceptor` | `TransformInterceptor` |
| Middleware | PascalCase + `Middleware` | `LoggingMiddleware` |
| Filter | PascalCase + `Filter` | `AllExceptionsFilter` |
| Pipe | PascalCase + `Pipe` | `ParseIntPipe` |
| Decorator | camelCase function | `@Roles()`, `@ResponseMessage()` |
| File names | kebab-case + suffix | `hackathon.controller.ts` |
| Route paths | kebab-case, plural | `/hackathons`, `/hackathons/:id` |
| Prisma model | PascalCase, singular | `model Hackathon {}` |
| Env variable | SCREAMING_SNAKE_CASE | `DATABASE_URL` |
