import { InputType, Field } from 'type-graphql';

@InputType()
export class UpdateActivityInput {
  @Field(() => String, { nullable: true })
  name?: string;

  @Field(() => String, { nullable: true })
  description?: string;

  @Field(() => String, { nullable: true })
  status?: string;
}
