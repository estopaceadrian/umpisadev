const DRAGON_FIELDS = `
  id
  name
  birthdate
  generationId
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
  createdAt
  updatedAt
`;

export const DRAGONS_QUERY = `
  query Dragons {
    dragons {
      ${DRAGON_FIELDS}
    }
  }
`;

export const CREATE_DRAGON_MUTATION = `
  mutation CreateDragon($name: String!) {
    createDragon(name: $name) {
      ${DRAGON_FIELDS}
    }
  }
`;

export const UPDATE_DRAGON_MUTATION = `
  mutation UpdateDragon($id: ID!, $name: String) {
    updateDragon(id: $id, name: $name) {
      ${DRAGON_FIELDS}
    }
  }
`;

export const DELETE_DRAGON_MUTATION = `
  mutation DeleteDragon($id: ID!) {
    deleteDragon(id: $id)
  }
`;
