import { ObjectType, Field, ID } from 'type-graphql';
import { Activity } from '../models/Activity';

@ObjectType()
export class ActivitySchema {
  @Field(() => ID)
  id!: string;

  @Field(() => String)
  name!: string;

  @Field(() => String, { nullable: true })
  description?: string;

  @Field(() => String)
  status!: string;

  @Field(() => Date)
  createdAt!: Date;

  @Field(() => Date)
  updatedAt!: Date;

  // Static method to map from model to schema
  static fromModel(activity: Activity): ActivitySchema {
    const schema = new ActivitySchema();
    schema.id = activity.id;
    schema.name = activity.name;
    schema.description = activity.description;
    schema.status = activity.status;
    schema.createdAt = activity.createdAt;
    schema.updatedAt = activity.updatedAt;
    return schema;
  }
}
