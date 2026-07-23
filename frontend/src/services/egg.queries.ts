export const MY_EGGS_QUERY = `
  query MyEggs {
    myEggs {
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
        name
      }
      createdAt
      updatedAt
    }
  }
`;
