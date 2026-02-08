/**
 * An unscored offer, before the scoring algorithm has been applied.
 */
export type UnscoredOffer = {
  carrierName: string;
  cost: number;           // in SEK
  deliveryDays: number;
  environmentalImpact: number;
};

export type FactorScore = {
  label: string;
  raw: number;
  unit: string;
  normalized: number;
  weight: number;
  weighted: number;
};

/**
 * A scored offer, ready to be returned in the API response.
 */
export type Offer = UnscoredOffer & {
  score: number;
  factors: FactorScore[];
  reasoning: string;
};
