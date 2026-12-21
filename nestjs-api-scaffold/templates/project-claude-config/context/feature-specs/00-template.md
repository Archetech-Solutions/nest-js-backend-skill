# Spec NN: Title

## What we need

One paragraph explaining the goal of this feature and why it's being built now.

## What to create

### Component / module name

- Requirement 1
- Requirement 2
- Requirement 3

### Prisma model (if needed)

```prisma
model Example {
  id    Int    @id @default(autoincrement())
  name  String
  // ...
}
```

### Endpoints

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| GET | /examples | Yes | Any | List all examples |
| POST | /examples | Yes | Admin | Create a new example |

## Checks

- [ ] `npm run build` compiles without errors
- [ ] `npm run test` passes
- [ ] Endpoints return correct status codes
- [ ] Validation rejects invalid input with 400
- [ ] Unauthorized access returns 401/403
