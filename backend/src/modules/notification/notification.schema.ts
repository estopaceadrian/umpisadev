export const typeDefs = `
  type Notification {
    id: ID!
    message: String!
    read: Boolean!
    createdAt: String!
  }

  type Query {
    myNotifications: [Notification!]!
  }

  type Mutation {
    markNotificationRead(id: ID!): Notification!
  }
`;
