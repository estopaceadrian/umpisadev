export const DRAGON = {
  MAX_NAME_LENGTH: 100,
  MAX_PER_USER: 5,
} as const;

export type TraitType = 'backgroundColor' | 'pattern' | 'build' | 'size';

export type TraitDefinition = {
  type: TraitType;
  values: string[];
};

export const TRAITS: TraitDefinition[] = [
  {
    type: 'backgroundColor',
    values: ['black', 'white', 'green', 'blue'],
  },
  {
    type: 'pattern',
    values: ['plain', 'striped', 'spotted', 'patchy'],
  },
  {
    type: 'build',
    values: ['slender', 'stocky', 'sporty', 'skinny'],
  },
  {
    type: 'size',
    values: ['small', 'medium', 'large', 'enormous'],
  },
];
