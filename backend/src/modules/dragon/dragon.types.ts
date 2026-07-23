export type DragonInput = {
  name: string;
  ownerId: string;
  isPublic?: boolean;
  saleValue?: number;
  sireValue?: number;
  generationId?: number | null;
};

export type DragonUpdateInput = {
  name?: string;
  isPublic?: boolean;
  saleValue?: number;
  sireValue?: number;
  generationId?: number | null;
};

export type CreateDragonArgs = Omit<DragonInput, 'ownerId'>;

export type UpdateDragonArgs = DragonUpdateInput & { id: string };
