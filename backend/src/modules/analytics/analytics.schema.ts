export const typeDefs = `
  enum AnalyticsEventType {
    PAGE_VIEW
    API_CALL
    DRAGON_CREATED
    DRAGON_MATED
    EGG_HATCHED
  }

  type AnalyticsEvent {
    id: ID!
    type: AnalyticsEventType!
    properties: String!
    createdAt: String!
  }

  type Query {
    myAnalytics(limit: Int): [AnalyticsEvent!]!
  }

  type Mutation {
    logAnalytics(type: AnalyticsEventType!, properties: String): AnalyticsEvent!
  }
`;
