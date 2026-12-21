# Project overview

<!-- Replace this template with your actual project details -->

## Summary

__PROJECT_NAME__ is a NestJS TypeScript API that [describe what your API does in one paragraph].

## Goals

1. [Concrete, measurable goal — e.g., "Authenticated users can create and manage hackathons"]
2. [Second goal — e.g., "Admins can assign roles and control access to resources"]
3. [Third goal — e.g., "API documentation is auto-generated and always up to date via Swagger"]

## Core user flow

1. User signs up / logs in via `/auth/signup` or `/auth/login`
2. Session is created and returned
3. User accesses protected resources with session token
4. Admin-only endpoints require `admin` role
5. CRUD operations on domain entities follow REST conventions
6. All responses follow the standard shape: `{ statusCode, message, data }`

## Features

| Feature | Technology | Notes |
|---|---|---|
| Framework | NestJS | TypeScript strict, modular architecture |
| Database | Prisma + PostgreSQL | Type-safe ORM with migrations |
| Authentication | Better Auth | Session-based with role support |
| Security | Arcjet | Rate limiting, bot protection |
| Validation | class-validator | DTO decorators, global ValidationPipe |
| Documentation | @nestjs/swagger | Auto-generated OpenAPI docs at `/api/docs` |

## Scope

### In scope

- User authentication (signup, login, logout, session management)
- Role-based access control (admin, participant)
- CRUD operations for domain entities
- Input validation on all endpoints
- Consistent error handling and response format
- API documentation via Swagger

### Out of scope (for now)

- File uploads
- WebSocket / real-time features
- Email notifications
- Background job processing
- Deployment / CI-CD pipeline

## Success criteria

- [ ] Authenticated user can sign up, log in, and access protected routes
- [ ] Admin-only routes reject non-admin users with 403
- [ ] All CRUD endpoints return consistent response shape
- [ ] Invalid input returns 400 with descriptive validation errors
- [ ] `npm run build` compiles without errors
- [ ] `npm run test` passes all tests
- [ ] Swagger docs at `/api/docs` show all endpoints
