# Prisma patterns for NestJS

## PrismaService setup

```typescript
// src/database/prisma/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

```typescript
// src/database/prisma/prisma.module.ts
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

The `@Global()` decorator means PrismaService is available everywhere without importing PrismaModule in each feature module.

## Schema design

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  ADMIN
  PARTICIPANT
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String
  role      Role     @default(PARTICIPANT)
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  hackathons            Hackathon[]
  hackathonParticipants HackathonParticipant[]

  @@map("users")
}

model Hackathon {
  id          Int      @id @default(autoincrement())
  name        String
  description String?
  startDate   DateTime @map("start_date")
  endDate     DateTime @map("end_date")
  isActive    Boolean  @default(true) @map("is_active")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  authorId String @map("author_id")
  author   User   @relation(fields: [authorId], references: [id])

  participants HackathonParticipant[]

  @@map("hackathons")
}

model HackathonParticipant {
  id        Int      @id @default(autoincrement())
  joinedAt  DateTime @default(now()) @map("joined_at")

  userId      String    @map("user_id")
  user        User      @relation(fields: [userId], references: [id])
  hackathonId Int       @map("hackathon_id")
  hackathon   Hackathon @relation(fields: [hackathonId], references: [id], onDelete: Cascade)

  @@unique([userId, hackathonId])
  @@map("hackathon_participants")
}
```

## Schema conventions

- Model names: PascalCase singular (`User`, `Hackathon`).
- Table names: snake_case plural via `@@map("users")`.
- Column names: camelCase in Prisma, snake_case in DB via `@map("created_at")`.
- Always add `createdAt` and `updatedAt` to every model.
- Use `@default(cuid())` or `@default(uuid())` for string IDs, `@default(autoincrement())` for integer IDs.
- Use enums for fixed sets of values (`Role`, `Status`).
- Define explicit `onDelete` behavior on relations (`Cascade`, `SetNull`, `Restrict`).
- Use `@@unique` for composite uniqueness constraints.

## Migrations

```bash
# Create a migration after changing schema.prisma
npx prisma migrate dev --name spec-name-model

# Apply migrations in production
npx prisma migrate deploy

# Reset database (dev only)
npx prisma migrate reset

# Generate Prisma Client after schema changes
npx prisma generate
```

## Seeding

```typescript
// prisma/seed.ts
import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      role: Role.ADMIN,
    },
  });

  console.log({ admin });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

Add to `package.json`:

```json
{
  "prisma": {
    "seed": "ts-node prisma/seed.ts"
  }
}
```

Run with `npx prisma db seed`.

## Common query patterns

### Find with relations

```typescript
const hackathon = await this.prisma.hackathon.findUnique({
  where: { id },
  include: {
    author: { select: { id: true, name: true, email: true } },
    participants: { include: { user: true } },
  },
});
```

### Pagination

```typescript
async findAll(page: number = 1, limit: number = 10) {
  const skip = (page - 1) * limit;
  const [data, total] = await Promise.all([
    this.prisma.hackathon.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    this.prisma.hackathon.count(),
  ]);
  return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
}
```

### Transactions

```typescript
await this.prisma.$transaction(async (tx) => {
  const hackathon = await tx.hackathon.update({
    where: { id },
    data: { isActive: false },
  });
  await tx.hackathonParticipant.deleteMany({
    where: { hackathonId: id },
  });
  return hackathon;
});
```

### Filtering and search

```typescript
async search(query: string, isActive?: boolean) {
  return this.prisma.hackathon.findMany({
    where: {
      AND: [
        query ? { name: { contains: query, mode: 'insensitive' } } : {},
        isActive !== undefined ? { isActive } : {},
      ],
    },
  });
}
```
