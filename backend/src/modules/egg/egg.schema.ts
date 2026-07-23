export const typeDefs = `
  enum EggStatus {
    INCUBATING
    HATCHED
  }

  type Egg {
    id: ID!
    status: EggStatus!
    hatchesAt: String!
    createdAt: String!
    updatedAt: String!
    ownerId: String!
    parentA: Dragon!
    parentB: Dragon!
    hatchedDragon: Dragon
    traits: [DragonTrait!]!
  }

  type Query {
    myEggs: [Egg!]!
    egg(id: ID!): Egg
  }
`;
