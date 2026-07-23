export const typeDefs = `
  type User {
    id: ID!
    email: String!
    name: String!
    birthday: String
    createdAt: String!
    updatedAt: String
  }

  type Query {
    user(id: ID!): User
  }

  type Mutation {
    updateUser(id: ID!, name: String, email: String, birthday: String): User!
    deleteUser(id: ID!): Boolean!
  }
`;
