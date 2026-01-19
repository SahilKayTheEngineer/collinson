import { ObjectType, Field, Float } from 'type-graphql';

@ObjectType()
export class WeatherSchema {
  @Field(() => String)
  date!: string;

  @Field(() => Float)
  maxTemperature!: number;

  @Field(() => Float)
  minTemperature!: number;

  @Field(() => Float)
  precipitation!: number;

  @Field(() => Number)
  weatherCode!: number;

  @Field(() => String)
  condition!: string;

  @Field(() => Float)
  averageTemperature!: number;
}
