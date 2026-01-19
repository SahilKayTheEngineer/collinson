import { buildSchema } from 'type-graphql';
import { ActivityResolver } from './resolvers/ActivityResolver';
import { TravelResolver } from './resolvers/TravelResolver';

export const createSchema = () =>
  buildSchema({
    resolvers: [ActivityResolver, TravelResolver],
    validate: false,
  });
