import { ObjectType, Field, ID, Float } from 'type-graphql';

@ObjectType()
export class CitySchema {
  @Field(() => ID)
  id!: number;

  @Field(() => String)
  name!: string;

  @Field(() => Float)
  latitude!: number;

  @Field(() => Float)
  longitude!: number;

  @Field(() => String)
  country!: string;

  @Field(() => String, { nullable: true })
  region?: string;

  @Field(() => String)
  fullName!: string;
}
