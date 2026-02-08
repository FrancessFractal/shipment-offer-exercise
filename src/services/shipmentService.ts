import { Shipment } from '../domain/Shipment';
import { Offer, UnscoredOffer } from '../domain/Offer';
import { Carrier } from '../domain/Carrier';
import { carriers } from './carriers';
import { checkEligibility } from './eligibilityService';
import { scoreOffers } from './scoringService';

/**
 * Compute total shipment weight, accounting for package quantities.
 */
export function getTotalWeight(shipment: Shipment): number {
  return shipment.packages.reduce(
    (sum, pkg) => sum + pkg.weight * pkg.quantity,
    0,
  );
}

/**
 * Check whether a carrier is eligible for a given shipment.
 * A carrier is ineligible if ANY of its rules are violated by ANY package.
 */
export function isEligible(carrier: Carrier, shipment: Shipment): boolean {
  return carrier.rules.every(rule => checkEligibility(rule, shipment).eligible);
}

/**
 * Build an unscored offer from an eligible carrier and shipment.
 */
export function buildUnscoredOffer(carrier: Carrier, shipment: Shipment): UnscoredOffer {
  const totalWeight = getTotalWeight(shipment);
  return {
    carrierName: carrier.name,
    cost: totalWeight * carrier.costPerKg,
    deliveryDays: carrier.deliveryDays,
    environmentalImpact: carrier.environmentalImpact,
  };
}

export class ShipmentService {
  /**
   * Given a shipment, return ranked offers from eligible carriers.
   */
  getOffers(shipment: Shipment): Offer[] {
    const unscoredOffers = carriers
      .filter(carrier => isEligible(carrier, shipment))
      .map(carrier => buildUnscoredOffer(carrier, shipment));

    return scoreOffers(unscoredOffers);
  }
}
