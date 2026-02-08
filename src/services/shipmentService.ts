import { Shipment } from '../domain/Shipment';
import { Offer } from '../domain/Offer';
import { carriers } from './carriers';
import { checkEligibility } from './eligibilityService';

export class ShipmentService {
  /**
   * Given a shipment, return ranked offers from eligible carriers.
   */
  getOffers(shipment: Shipment): Offer[] {
    // TODO: relocate weight logic
    const totalWeight = shipment.packages.reduce(
      (sum, pkg) => sum + pkg.weight * pkg.quantity,
      0,
    );

    return carriers.filter(carrier => {
      // TODO: relocate this logic into some sort of isEligible(carrier) function for reuse and testability
        return carrier.rules.every(rule => {
          return checkEligibility(rule, shipment).eligible;
        })
      })
      .map(carrier => {
        // TODO probably relocate this into a generateOffer(carrier, shipment) function
        return {
          carrierName: carrier.name,
          cost: totalWeight * carrier.costPerKg,
          deliveryDays: carrier.deliveryDays,
          environmentalImpact: carrier.environmentalImpact,
        }
      })

  }
}
