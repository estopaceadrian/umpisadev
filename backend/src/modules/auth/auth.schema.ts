export const typeDefs = `
  type AuthPayload {
    token: String!
    user: User!
  }

  type Query {
    me: User
  }

  type Mutation {
    signup(email: String!, password: String!, name: String!, birthday: String): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
  }
`;
