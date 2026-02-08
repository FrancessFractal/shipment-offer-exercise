import { Package } from './Package';
import { Shipment } from './Shipment';

/**
 * Discriminated union of all eligibility rule types.
 * Each rule is self-describing and serializable (important for future MongoDB migration).
 *
 * To add a new rule:
 *   1. Add a new variant to this union
 *   2. Add a corresponding evaluator in eligibilityService.ts
 */
export type EligibilityRule =
  | { scope: 'shipment'; type: 'originCountry'; value: string }
  | { scope: 'shipment'; type: 'destinationCountry'; value: string }
  | { scope: 'shipment'; type: 'maxTotalWeight'; value: number }
  | { scope: 'package'; type: 'minWeight'; value: number }
  | { scope: 'package'; type: 'maxWeight'; value: number }
  | { scope: 'package'; type: 'maxVolume'; value: number };
