import { TRAITS, type TraitType } from './dragon.constants';

export type DragonTrait = {
  traitType: TraitType | string;
  traitValue: string;
};

/** Draconomy-style random trait roll for a new dragon. */
export function randomTraits(): DragonTrait[] {
  return TRAITS.map((trait) => ({
    traitType: trait.type,
    traitValue: trait.values[Math.floor(Math.random() * trait.values.length)]!,
  }));
}

function charSum(value: string): number {
  return value.split('').reduce((sum, character) => sum + character.charCodeAt(0), 0);
}

function encodeTrait(value: string): string {
  return Buffer.from(value, 'utf8').toString('base64');
}

/**
 * Weighted pick between two parent trait values (Draconomy Breeder.pickTrait).
 * Same values → keep; otherwise random weighted by base64 char sums.
 */
export function pickTrait(matronTrait: string, patronTrait: string): string {
  if (matronTrait === patronTrait) return matronTrait;

  const matronSum = charSum(encodeTrait(matronTrait));
  const patronSum = charSum(encodeTrait(patronTrait));
  const randNum = Math.floor(Math.random() * (matronSum + patronSum));

  return randNum < matronSum ? matronTrait : patronTrait;
}

/** Inherit one trait set from two parents. */
export function breedTraits(matronTraits: DragonTrait[], patronTraits: DragonTrait[]): DragonTrait[] {
  return matronTraits.map((matron) => {
    const patron = patronTraits.find((trait) => trait.traitType === matron.traitType);
    return {
      traitType: matron.traitType,
      traitValue: pickTrait(matron.traitValue, patron?.traitValue ?? matron.traitValue),
    };
  });
}

export function parseTraits(value: unknown): DragonTrait[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is DragonTrait => {
      return (
        !!item &&
        typeof item === 'object' &&
        typeof (item as DragonTrait).traitType === 'string' &&
        typeof (item as DragonTrait).traitValue === 'string'
      );
    })
    .map((item) => ({
      traitType: item.traitType,
      traitValue: item.traitValue,
    }));
}
