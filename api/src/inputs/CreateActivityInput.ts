import { InputType, Field } from 'type-graphql';

@InputType()
export class CreateActivityInput {
  @Field(() => String)
  name!: string;

  @Field(() => String, { nullable: true })
  description?: string;

  @Field(() => String, { nullable: true, defaultValue: 'active' })
  status?: string;
}
