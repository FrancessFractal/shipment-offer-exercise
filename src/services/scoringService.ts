import { FactorScore, Offer, UnscoredOffer } from '../domain/Offer';

/**
 * Weights for each scoring factor. Must sum to 1.
 * Adjust these to change the relative importance of each factor.
 */
const WEIGHTS = {
  cost: 0.4,
  delivery: 0.35,
  environment: 0.25,
};

/**
 * Normalize a value within a range so that *lower* raw values produce *higher* scores.
 * Returns 1.0 if all values in the range are equal (no differentiation possible).
 */
function normalize(value: number, min: number, max: number): number {
  if (max === min) return 1.0;
  return 1 - (value - min) / (max - min);
}

/**
 * Build a human-readable reasoning string from factor scores.
 */
function buildReasoning(factors: FactorScore[], finalScore: number): string {
  const parts = factors.map(f =>
    `${f.label}: ${f.raw}${f.unit} → ${f.normalized.toFixed(2)} (×${(f.weight * 100).toFixed(0)}%)`
  );
  return `Score: ${finalScore.toFixed(2)} | ${parts.join(' + ')}`;
}

export class ScoringService {
  /**
   * Score and rank a list of unscored offers using weighted normalized scoring.
   *
   * Each factor (cost, delivery time, environmental impact) is normalized to 0–1
   * relative to the best and worst values in the eligible set, then combined with
   * configurable weights. Lower raw values are better for all three factors.
   *
   * Returns offers sorted descending by score (best first).
   */
  scoreOffers(unscoredOffers: UnscoredOffer[]): Offer[] {
    if (unscoredOffers.length === 0) return [];

    // If there's only one offer, it gets a perfect score — there's nothing to compare against.
    if (unscoredOffers.length === 1) {
      const offer = unscoredOffers[0];
      const factors: FactorScore[] = [
        { label: 'Cost', raw: offer.cost, unit: ' SEK', normalized: 1, weight: WEIGHTS.cost, weighted: WEIGHTS.cost },
        { label: 'Delivery', raw: offer.deliveryDays, unit: ' days', normalized: 1, weight: WEIGHTS.delivery, weighted: WEIGHTS.delivery },
        { label: 'Environment', raw: offer.environmentalImpact, unit: '', normalized: 1, weight: WEIGHTS.environment, weighted: WEIGHTS.environment },
      ];
      return [{
        ...offer,
        score: 1,
        factors,
        reasoning: buildReasoning(factors, 1),
      }];
    }

    // Find min/max for each factor across the eligible set
    const costs = unscoredOffers.map(o => o.cost);
    const days = unscoredOffers.map(o => o.deliveryDays);
    const envs = unscoredOffers.map(o => o.environmentalImpact);

    const ranges = {
      cost: { min: Math.min(...costs), max: Math.max(...costs) },
      delivery: { min: Math.min(...days), max: Math.max(...days) },
      environment: { min: Math.min(...envs), max: Math.max(...envs) },
    };

    // Score each offer
    const scored: Offer[] = unscoredOffers.map(offer => {
      const costScore = normalize(offer.cost, ranges.cost.min, ranges.cost.max);
      const deliveryScore = normalize(offer.deliveryDays, ranges.delivery.min, ranges.delivery.max);
      const envScore = normalize(offer.environmentalImpact, ranges.environment.min, ranges.environment.max);

      const factors: FactorScore[] = [
        { label: 'Cost', raw: offer.cost, unit: ' SEK', normalized: costScore, weight: WEIGHTS.cost, weighted: costScore * WEIGHTS.cost },
        { label: 'Delivery', raw: offer.deliveryDays, unit: ' days', normalized: deliveryScore, weight: WEIGHTS.delivery, weighted: deliveryScore * WEIGHTS.delivery },
        { label: 'Environment', raw: offer.environmentalImpact, unit: '', normalized: envScore, weight: WEIGHTS.environment, weighted: envScore * WEIGHTS.environment },
      ];

      const finalScore = factors.reduce((sum, f) => sum + f.weighted, 0);

      return {
        ...offer,
        score: Math.round(finalScore * 100) / 100,
        factors,
        reasoning: buildReasoning(factors, finalScore),
      };
    });

    // Sort descending by score
    return scored.sort((a, b) => b.score - a.score);
  }
}
