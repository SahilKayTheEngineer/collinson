import { ObjectType, Field, Float } from 'type-graphql';

export enum ActivityType {
  SKIING = 'SKIING',
  SURFING = 'SURFING',
  INDOOR_SIGHTSEEING = 'INDOOR_SIGHTSEEING',
  OUTDOOR_SIGHTSEEING = 'OUTDOOR_SIGHTSEEING',
}

@ObjectType()
export class ActivityRankingSchema {
  @Field(() => String)
  activityType!: ActivityType;

  @Field(() => Float)
  score!: number;

  @Field(() => String)
  recommendation!: string;

  @Field(() => String, { nullable: true })
  reason?: string;
}
