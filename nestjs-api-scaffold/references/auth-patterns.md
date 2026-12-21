# Authentication patterns for NestJS

## Better Auth integration

Better Auth provides session-based authentication with built-in role support. It works as a standalone auth server that NestJS delegates to.

### Installation

```bash
npm install better-auth
```

### Auth service

```typescript
// src/auth/auth.service.ts
import { Injectable } from '@nestjs/common';
import { betterAuth } from 'better-auth';
import { PrismaService } from '../database/prisma/prisma.service';

@Injectable()
export class AuthService {
  private auth: ReturnType<typeof betterAuth>;

  constructor(private readonly prisma: PrismaService) {
    this.auth = betterAuth({
      database: prisma,
      secret: process.env.BETTER_AUTH_SECRET,
      emailAndPassword: {
        enabled: true,
      },
      session: {
        expiresIn: 60 * 60 * 24 * 7, // 7 days
      },
    });
  }

  getAuth() {
    return this.auth;
  }

  async getSession(request: any) {
    return this.auth.api.getSession({ headers: request.headers });
  }
}
```

### Auth controller

```typescript
// src/auth/auth.controller.ts
import { Controller, Post, Body, Req, Res, Get, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { Request, Response } from 'express';
import { AuthGuard } from '../common/guards/auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  async signup(
    @Body() body: { email: string; password: string; name: string },
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const result = await this.authService.getAuth().api.signUpEmail({
      body: { email: body.email, password: body.password, name: body.name },
    });
    return res.json(result);
  }

  @Post('login')
  async login(
    @Body() body: { email: string; password: string },
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const result = await this.authService.getAuth().api.signInEmail({
      body: { email: body.email, password: body.password },
    });
    return res.json(result);
  }

  @Post('logout')
  @UseGuards(AuthGuard)
  async logout(@Req() req: Request, @Res() res: Response) {
    await this.authService.getAuth().api.signOut({ headers: req.headers });
    return res.json({ message: 'Logged out successfully' });
  }

  @Get('me')
  @UseGuards(AuthGuard)
  getProfile(@CurrentUser() user: any) {
    return user;
  }
}
```

### Auth module

```typescript
// src/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
```

## Auth guard pattern

The auth guard checks the session on every protected route:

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

## Role-based access control

Roles are stored on the user model and checked by the RolesGuard via the `@Roles()` decorator.

```typescript
// Usage in a controller
@Post()
@UseGuards(AuthGuard, RolesGuard)
@Roles('admin')
create(@Body() dto: CreateHackathonDto, @CurrentUser('id') userId: string) {
  return this.hackathonService.create(dto, userId);
}

@Get()
findAll() {
  // No guard = public endpoint
  return this.hackathonService.findAll();
}

@Post(':id/join')
@UseGuards(AuthGuard)
join(
  @Param('id', ParseIntPipe) id: number,
  @CurrentUser('id') userId: string,
) {
  // Any authenticated user can join
  return this.hackathonService.join(id, userId);
}
```

### Access levels

| Level | Guards | Who |
|---|---|---|
| Public | None | Anyone |
| Authenticated | `@UseGuards(AuthGuard)` | Any logged-in user |
| Role-restricted | `@UseGuards(AuthGuard, RolesGuard)` + `@Roles('admin')` | Users with the specified role |

## Passport alternative

If using Passport instead of Better Auth:

```bash
npm install @nestjs/passport passport passport-local passport-jwt
npm install -D @types/passport-local @types/passport-jwt
```

The guard pattern stays the same — only the AuthService internals change. The controller decorators, `@Roles()`, `@CurrentUser()`, and the RolesGuard work identically with either auth provider.
