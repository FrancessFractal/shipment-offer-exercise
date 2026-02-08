import { EligibilityRule } from './EligibilityRule';

export type Carrier = {
  name: string;
  costPerKg: number;         // SEK per kg
  deliveryDays: number;
  environmentalImpact: number;
  rules: EligibilityRule[];
};
