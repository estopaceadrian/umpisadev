export const MATE_DRAGONS_MUTATION = `
  mutation MateDragons($dragonAId: ID!, $dragonBId: ID!) {
    mateDragons(dragonAId: $dragonAId, dragonBId: $dragonBId) {
      id
      status
      hatchesAt
      ownerId
      traits {
        traitType
        traitValue
      }
      parentA {
        id
        name
      }
      parentB {
        id
        name
      }
      hatchedDragon {
        id
      }
      createdAt
      updatedAt
    }
  }
`;
