import { Resolver, Query, Mutation, Arg, ID } from 'type-graphql';
import { AppDataSource } from '../data-source';
import { Activity } from '../models/Activity';
import { ActivitySchema } from '../schemas/ActivitySchema';
import { CreateActivityInput } from '../inputs/CreateActivityInput';
import { UpdateActivityInput } from '../inputs/UpdateActivityInput';

@Resolver(() => ActivitySchema)
export class ActivityResolver {
  private activityRepository = AppDataSource.getRepository(Activity);

  @Query(() => [ActivitySchema], { description: 'Get all activities' })
  async activities(): Promise<ActivitySchema[]> {
    const activities = await this.activityRepository.find({
      order: { createdAt: 'DESC' },
    });
    return activities.map(activity => ActivitySchema.fromModel(activity));
  }

  @Query(() => ActivitySchema, { nullable: true, description: 'Get activity by ID' })
  async activity(@Arg('id', () => ID) id: string): Promise<ActivitySchema | null> {
    const activity = await this.activityRepository.findOne({ where: { id } });
    if (!activity) {
      return null;
    }
    return ActivitySchema.fromModel(activity);
  }

  @Mutation(() => ActivitySchema, { description: 'Create a new activity' })
  async createActivity(
    @Arg('input', () => CreateActivityInput) input: CreateActivityInput
  ): Promise<ActivitySchema> {
    const activity = this.activityRepository.create({
      name: input.name,
      description: input.description,
      status: input.status || 'active',
    });
    const savedActivity = await this.activityRepository.save(activity);
    return ActivitySchema.fromModel(savedActivity);
  }

  @Mutation(() => ActivitySchema, { nullable: true, description: 'Update an activity' })
  async updateActivity(
    @Arg('id', () => ID) id: string,
    @Arg('input', () => UpdateActivityInput) input: UpdateActivityInput
  ): Promise<ActivitySchema | null> {
    const activity = await this.activityRepository.findOne({ where: { id } });
    if (!activity) {
      return null;
    }

    if (input.name !== undefined) activity.name = input.name;
    if (input.description !== undefined) activity.description = input.description;
    if (input.status !== undefined) activity.status = input.status;

    const updatedActivity = await this.activityRepository.save(activity);
    return ActivitySchema.fromModel(updatedActivity);
  }

  @Mutation(() => Boolean, { description: 'Delete an activity' })
  async deleteActivity(@Arg('id', () => ID) id: string): Promise<boolean> {
    const result = await this.activityRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
