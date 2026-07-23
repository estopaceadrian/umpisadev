export const MY_NOTIFICATIONS_QUERY = `
  query MyNotifications {
    myNotifications {
      id
      message
      read
      createdAt
    }
  }
`;

export const MARK_NOTIFICATION_READ_MUTATION = `
  mutation MarkNotificationRead($id: ID!) {
    markNotificationRead(id: $id) {
      id
      read
    }
  }
`;
