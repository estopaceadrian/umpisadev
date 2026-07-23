export type User = {
  id: string;
  email: string;
  name: string;
  birthday?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type DragonTrait = {
  traitType: string;
  traitValue: string;
};

export type DragonParent = {
  id: string;
  name: string;
};

export type Dragon = {
  id: string;
  name: string;
  birthdate: string;
  generationId?: number | null;
  ownerId: string;
  traits: DragonTrait[];
  parentA?: DragonParent | null;
  parentB?: DragonParent | null;
  createdAt: string;
  updatedAt?: string;
};

export type Egg = {
  id: string;
  status: 'INCUBATING' | 'HATCHED';
  hatchesAt: string;
  ownerId: string;
  traits: DragonTrait[];
  parentA: DragonParent;
  parentB: DragonParent;
  hatchedDragon?: { id: string; name?: string } | null;
  createdAt: string;
  updatedAt?: string;
};

export type Notification = {
  id: string;
  message: string;
  read: boolean;
  createdAt: string;
};
