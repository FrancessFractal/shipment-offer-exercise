import { describe, it, expect } from 'vitest';
import { ScoringService } from './scoringService';
import { UnscoredOffer } from '../domain/Offer';

const service = new ScoringService();

/* ------------------------------------------------------------------ */
/*  Helper                                                             */
/* ------------------------------------------------------------------ */

function offer(
  carrierName: string,
  cost: number,
  deliveryDays: number,
  environmentalImpact: number,
): UnscoredOffer {
  return { carrierName, cost, deliveryDays, environmentalImpact };
}

/* ------------------------------------------------------------------ */
/*  Empty input                                                        */
/* ------------------------------------------------------------------ */

describe('empty input', () => {
  it('returns an empty array when given no offers', () => {
    expect(service.scoreOffers([])).toEqual([]);
  });
});

/* ------------------------------------------------------------------ */
/*  Single offer                                                       */
/* ------------------------------------------------------------------ */

describe('single offer', () => {
  it('gives a single offer a perfect score of 1', () => {
    const result = service.scoreOffers([offer('DHL', 100, 3, 5)]);
    expect(result).toHaveLength(1);
    expect(result[0].score).toBeCloseTo(1.0);
  });

  it('preserves the original offer fields', () => {
    const result = service.scoreOffers([offer('DHL', 100, 3, 5)]);
    expect(result[0].carrierName).toBe('DHL');
    expect(result[0].cost).toBe(100);
    expect(result[0].deliveryDays).toBe(3);
    expect(result[0].environmentalImpact).toBe(5);
  });
});

/* ------------------------------------------------------------------ */
/*  Output shape                                                       */
/* ------------------------------------------------------------------ */

describe('output shape', () => {
  it('each scored offer includes a numeric score and a non-empty reasoning string', () => {
    const result = service.scoreOffers([
      offer('A', 100, 3, 5),
      offer('B', 200, 1, 10),
    ]);
    for (const o of result) {
      expect(typeof o.score).toBe('number');
      expect(typeof o.reasoning).toBe('string');
      expect(o.reasoning.length).toBeGreaterThan(0);
    }
  });
});

/* ------------------------------------------------------------------ */
/*  Scoring calculation – two offers                                   */
/* ------------------------------------------------------------------ */

describe('two offers', () => {
  it('scores correctly using weighted normalized scoring', () => {
    // A: cheap, slow, green   |   B: expensive, fast, dirty
    const result = service.scoreOffers([
      offer('A', 100, 3, 5),
      offer('B', 200, 1, 10),
    ]);

    // Cost   (lower better): A → 1.0,  B → 0.0
    // Delivery (lower better): A → 0.0,  B → 1.0
    // Env    (lower better): A → 1.0,  B → 0.0
    //
    // Score A = 0.4×1 + 0.35×0 + 0.25×1 = 0.65
    // Score B = 0.4×0 + 0.35×1 + 0.25×0 = 0.35
    const a = result.find(o => o.carrierName === 'A')!;
    const b = result.find(o => o.carrierName === 'B')!;
    expect(a.score).toBeCloseTo(0.65);
    expect(b.score).toBeCloseTo(0.35);
  });
});

/* ------------------------------------------------------------------ */
/*  Scoring calculation – three offers                                 */
/* ------------------------------------------------------------------ */

describe('three offers', () => {
  it('computes correct normalized scores across three offers', () => {
    const result = service.scoreOffers([
      offer('A', 100, 5, 10),
      offer('B', 200, 3, 5),
      offer('C', 300, 1, 1),
    ]);

    // Cost:     min=100, max=300   →  A=1.0,   B=0.5,       C=0.0
    // Delivery: min=1,   max=5     →  A=0.0,   B=0.5,       C=1.0
    // Env:      min=1,   max=10    →  A=0.0,   B=5/9≈0.556, C=1.0
    //
    // Score A = 0.4×1.0 + 0.35×0.0 + 0.25×0.0        = 0.4
    // Score B = 0.4×0.5 + 0.35×0.5 + 0.25×(5/9)      ≈ 0.5139
    // Score C = 0.4×0.0 + 0.35×1.0 + 0.25×1.0        = 0.6
    const a = result.find(o => o.carrierName === 'A')!;
    const b = result.find(o => o.carrierName === 'B')!;
    const c = result.find(o => o.carrierName === 'C')!;

    expect(a.score).toBeCloseTo(0.4);
    expect(b.score).toBeCloseTo(0.2 + 0.175 + 0.25 * (5 / 9));
    expect(c.score).toBeCloseTo(0.6);
  });
});

/* ------------------------------------------------------------------ */
/*  Extreme cases – best-in-all and worst-in-all                       */
/* ------------------------------------------------------------------ */

describe('extreme cases', () => {
  it('offer that is best in all categories gets a score of 1', () => {
    const result = service.scoreOffers([
      offer('Best', 100, 1, 1),
      offer('Worst', 300, 5, 10),
    ]);
    const best = result.find(o => o.carrierName === 'Best')!;
    expect(best.score).toBeCloseTo(1.0);
  });

  it('offer that is worst in all categories gets a score of 0', () => {
    const result = service.scoreOffers([
      offer('Best', 100, 1, 1),
      offer('Worst', 300, 5, 10),
    ]);
    const worst = result.find(o => o.carrierName === 'Worst')!;
    expect(worst.score).toBeCloseTo(0.0);
  });
});

/* ------------------------------------------------------------------ */
/*  Tied factor                                                        */
/* ------------------------------------------------------------------ */

describe('tied factor', () => {
  it('when all offers share the same value for a factor, that factor normalizes to 1 for all', () => {
    // Same cost, different delivery and environment
    const result = service.scoreOffers([
      offer('A', 100, 3, 5),
      offer('B', 100, 1, 10),
    ]);

    // Cost:     tied → 1 for both
    // Delivery: A → 0.0,  B → 1.0
    // Env:      A → 1.0,  B → 0.0
    //
    // Score A = 0.4×1 + 0.35×0 + 0.25×1 = 0.65
    // Score B = 0.4×1 + 0.35×1 + 0.25×0 = 0.75
    const a = result.find(o => o.carrierName === 'A')!;
    const b = result.find(o => o.carrierName === 'B')!;
    expect(a.score).toBeCloseTo(0.65);
    expect(b.score).toBeCloseTo(0.75);
  });

  it('when all offers are identical, all get a perfect score of 1', () => {
    const result = service.scoreOffers([
      offer('A', 100, 2, 5),
      offer('B', 100, 2, 5),
    ]);
    expect(result[0].score).toBeCloseTo(1.0);
    expect(result[1].score).toBeCloseTo(1.0);
  });
});

/* ------------------------------------------------------------------ */
/*  Sorting                                                            */
/* ------------------------------------------------------------------ */

describe('sorting', () => {
  it('returns offers sorted by score descending (best first)', () => {
    const result = service.scoreOffers([
      offer('Worst', 300, 5, 10),
      offer('Best', 100, 1, 1),
      offer('Mid', 200, 3, 5),
    ]);

    for (let i = 1; i < result.length; i++) {
      expect(result[i - 1].score).toBeGreaterThanOrEqual(result[i].score);
    }
    expect(result[0].carrierName).toBe('Best');
  });
});

/* ------------------------------------------------------------------ */
/*  Weights influence                                                  */
/* ------------------------------------------------------------------ */

describe('weights influence', () => {
  it('cost (0.4) outweighs delivery (0.35) which outweighs environment (0.25)', () => {
    // Each offer is best in exactly one factor and worst in the other two
    const result = service.scoreOffers([
      offer('CostChamp', 100, 5, 10),
      offer('SpeedChamp', 300, 1, 10),
      offer('GreenChamp', 300, 5, 1),
    ]);

    // Cost:     CostChamp=1, SpeedChamp=0, GreenChamp=0
    // Delivery: CostChamp=0, SpeedChamp=1, GreenChamp=0
    // Env:      CostChamp=0, SpeedChamp=0, GreenChamp=1
    //
    // CostChamp:  0.4×1 = 0.40
    // SpeedChamp: 0.35×1 = 0.35
    // GreenChamp: 0.25×1 = 0.25
    const costChamp = result.find(o => o.carrierName === 'CostChamp')!;
    const speedChamp = result.find(o => o.carrierName === 'SpeedChamp')!;
    const greenChamp = result.find(o => o.carrierName === 'GreenChamp')!;

    expect(costChamp.score).toBeGreaterThan(speedChamp.score);
    expect(speedChamp.score).toBeGreaterThan(greenChamp.score);
  });
});
