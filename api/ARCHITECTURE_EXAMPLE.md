# Architecture Pattern Examples

## Current: Combined Pattern (Recommended)

### Activity Entity + GraphQL Type Combined

```typescript
// src/entities/Activity.ts
import { Entity, Column } from 'typeorm';
import { ObjectType, Field } from 'type-graphql';

@ObjectType()  // GraphQL type
@Entity('activities')  // TypeORM entity
export class Activity {
  @Field()
  @Column()
  name!: string;
  
  @Field()
  @Column()
  status!: string;
}
```

**Usage:**
- Single file = single source of truth
- GraphQL automatically matches database
- Resolver uses same type

---

## Alternative: Separated Pattern

### Step 1: Pure TypeORM Entity

```typescript
// src/models/Activity.ts (pure database model)
import { Entity, Column } from 'typeorm';

@Entity('activities')
export class Activity {
  @Column()
  name!: string;
  
  @Column()
  status!: string;
  
  @Column({ type: 'jsonb' })  // Internal field, not exposed in API
  internalMetadata!: any;
}
```

### Step 2: GraphQL Schema Type

```typescript
// src/schemas/ActivitySchema.ts (GraphQL type)
import { ObjectType, Field } from 'type-graphql';

@ObjectType()
export class ActivitySchema {
  @Field()
  name!: string;
  
  @Field()
  status!: string;
  
  // internalMetadata is NOT in GraphQL schema
}
```

### Step 3: Resolver with Mapping

```typescript
// src/resolvers/ActivityResolver.ts
import { Activity } from '../models/Activity';  // DB model
import { ActivitySchema } from '../schemas/ActivitySchema';  // GraphQL type

@Resolver(() => ActivitySchema)
export class ActivityResolver {
  @Query(() => [ActivitySchema])
  async activities(): Promise<ActivitySchema[]> {
    const dbActivities = await this.repository.find();
    
    // Manual mapping required
    return dbActivities.map(activity => ({
      name: activity.name,
      status: activity.status,
      // internalMetadata excluded
    }));
  }
}
```

**Trade-offs:**
- ✅ Can hide `internalMetadata` from API
- ✅ Can transform/aggregate data
- ❌ Manual mapping code needed
- ❌ Duplicate field definitions
- ❌ Need to keep in sync manually

---

## Hybrid: Models + Input DTOs (Best of Both)

### Entity with Output Type

```typescript
// src/entities/Activity.ts
@ObjectType()  // Output type
@Entity('activities')
export class Activity {
  @Field()
  @Column()
  name!: string;
}
```

### Separate Input Types

```typescript
// src/inputs/CreateActivityInput.ts
import { InputType, Field } from 'type-graphql';

@InputType()
export class CreateActivityInput {
  @Field()
  name!: string;
  
  @Field({ nullable: true })
  description?: string;
}

// src/inputs/UpdateActivityInput.ts
@InputType()
export class UpdateActivityInput {
  @Field({ nullable: true })
  name?: string;
  
  @Field({ nullable: true })
  description?: string;
}
```

### Resolver Using Inputs

```typescript
@Resolver(() => Activity)
export class ActivityResolver {
  @Mutation(() => Activity)
  async createActivity(
    @Arg('input') input: CreateActivityInput
  ): Promise<Activity> {
    return await this.repository.save(input);
  }
  
  @Mutation(() => Activity)
  async updateActivity(
    @Arg('id') id: string,
    @Arg('input') input: UpdateActivityInput
  ): Promise<Activity> {
    // ...
  }
}
```

**Benefits:**
- ✅ Output types match entities (simple)
- ✅ Input types can differ (flexible validation)
- ✅ Common pattern in TypeGraphQL
