import { describe, expect, test } from 'vitest';
import { TRAITS } from 'src/modules/dragon/dragon.constants';
import { breedTraits, pickTrait, randomTraits } from 'src/modules/dragon/dragon.traits';

describe('dragon traits', () => {
  test('randomTraits returns one value per trait type', () => {
    const traits = randomTraits();
    expect(traits).toHaveLength(TRAITS.length);
    for (const def of TRAITS) {
      const found = traits.find((t) => t.traitType === def.type);
      expect(found).toBeTruthy();
      expect(def.values).toContain(found!.traitValue);
    }
  });

  test('pickTrait returns the shared value when parents match', () => {
    expect(pickTrait('blue', 'blue')).toBe('blue');
  });

  test('pickTrait returns one of the two parent values', () => {
    for (let i = 0; i < 20; i += 1) {
      const value = pickTrait('blue', 'green');
      expect(['blue', 'green']).toContain(value);
    }
  });

  test('breedTraits inherits by trait type', () => {
    const baby = breedTraits(
      [
        { traitType: 'size', traitValue: 'small' },
        { traitType: 'build', traitValue: 'stocky' },
      ],
      [
        { traitType: 'size', traitValue: 'large' },
        { traitType: 'build', traitValue: 'stocky' },
      ],
    );

    expect(baby).toHaveLength(2);
    expect(baby.find((t) => t.traitType === 'build')?.traitValue).toBe('stocky');
    expect(['small', 'large']).toContain(baby.find((t) => t.traitType === 'size')?.traitValue);
  });
});
