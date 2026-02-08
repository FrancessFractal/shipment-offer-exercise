import { Shipment } from '../domain/Shipment';
import { Offer } from '../domain/Offer';
import { carriers } from './carriers';

export class ShipmentService {
  /**
   * Given a shipment, return carrier offers.
   * TODO: filter by eligibility and sort by recommendation.
   */
  getOffers(shipment: Shipment): Offer[] {
    const totalWeight = shipment.packages.reduce(
      (sum, pkg) => sum + pkg.weight * pkg.quantity,
      0
    );

    return carriers.map((carrier) => ({
      carrierName: carrier.name,
      cost: totalWeight * carrier.costPerKg,
      deliveryDays: carrier.deliveryDays,
      environmentalImpact: carrier.environmentalImpact,
    }));
  }
}
