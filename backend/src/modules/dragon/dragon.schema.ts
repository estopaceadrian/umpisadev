export const typeDefs = `
  type User {
    id: ID!
    email: String!
    name: String!
    birthday: String
    createdAt: String!
    updatedAt: String
  }

  type DragonTrait {
    traitType: String!
    traitValue: String!
  }

  type DragonParentRef {
    id: ID!
    name: String!
  }

  type Dragon {
    id: ID!
    name: String!
    isPublic: Boolean!
    saleValue: Int!
    sireValue: Int!
    birthdate: String!
    generationId: Int
    ownerId: String!
    owner: User!
    traits: [DragonTrait!]!
    parentA: DragonParentRef
    parentB: DragonParentRef
    createdAt: String!
    updatedAt: String
  }

  type Query {
    dragons: [Dragon!]!
    dragon(id: ID!): Dragon
    publicDragons: [Dragon!]!
  }

  type Mutation {
    createDragon(name: String!, isPublic: Boolean, saleValue: Int, sireValue: Int, generationId: Int): Dragon!
    updateDragon(id: ID!, name: String, isPublic: Boolean, saleValue: Int, sireValue: Int): Dragon!
    deleteDragon(id: ID!): Boolean!
  }
`;
