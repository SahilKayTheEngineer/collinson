# Architecture Patterns: Models, Schemas, and Resolvers

## Current Pattern: Combined Entity + GraphQL Schema (TypeGraphQL)

**Structure:**
```
src/
  entities/
    Activity.ts          # TypeORM entity + GraphQL type (combined)
  resolvers/
    ActivityResolver.ts  # GraphQL resolvers
  schema.ts             # Schema builder
```

**Pros:**
- ✅ Single source of truth (entity = GraphQL type)
- ✅ Type safety - same type for DB and API
- ✅ Less code duplication
- ✅ Recommended by TypeGraphQL
- ✅ Auto-sync between database and GraphQL schema

**Cons:**
- ❌ Mixes concerns (database schema + API schema)
- ❌ Can't expose different fields to GraphQL vs database
- ❌ Less flexible if API needs to differ from DB model

---

## Alternative Pattern: Separated Models and Schemas

**Structure:**
```
src/
  models/              # TypeORM entities (pure database)
    Activity.ts
  schemas/             # GraphQL types
    ActivitySchema.ts
  resolvers/
    ActivityResolver.ts
  schema.ts
```

**Pros:**
- ✅ Clear separation of concerns
- ✅ Can have different GraphQL schema than database model
- ✅ Better for APIs that need to aggregate/transform data
- ✅ Models can be reused without GraphQL

**Cons:**
- ❌ Code duplication (fields defined twice)
- ❌ Need to manually sync models and schemas
- ❌ More files to maintain
- ❌ Type mapping required

---

## Hybrid Pattern: Models + Input DTOs

**Structure:**
```
src/
  entities/
    Activity.ts         # TypeORM + GraphQL Output type
  inputs/
    CreateActivityInput.ts  # GraphQL Input types
    UpdateActivityInput.ts
  resolvers/
    ActivityResolver.ts
```

**Pros:**
- ✅ Input types separate from entities (good for validation)
- ✅ Output types match entities (simpler)
- ✅ Best of both worlds

**Cons:**
- ❌ More files, but manageable

---

## Recommendation

**For most projects:** Use the **current pattern** (combined) because:
- TypeGraphQL is designed for this
- Most APIs expose entities as-is
- Simpler maintenance
- Type-safe by default

**Consider separation when:**
- GraphQL schema needs to differ significantly from DB model
- Building complex APIs with aggregations/transformations
- Need to support multiple API formats (GraphQL + REST)
- Team prefers strict separation of layers

---

## When to Use Each

### Use Combined (Current)
- ✅ Simple CRUD APIs
- ✅ GraphQL schema matches database model
- ✅ Single API interface (GraphQL only)
- ✅ Team familiar with TypeGraphQL

### Use Separated
- ✅ Complex business logic transformations
- ✅ Multiple API interfaces (GraphQL + REST + gRPC)
- ✅ Need to hide internal fields in API
- ✅ Legacy system integration

### Use Hybrid (Models + DTOs)
- ✅ Need input validation separate from output
- ✅ Complex mutations with different input shapes
- ✅ Want entity reuse without GraphQL exposure
