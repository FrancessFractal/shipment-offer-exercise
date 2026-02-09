import { Shipment } from '../domain/Shipment';
import { Offer, UnscoredOffer } from '../domain/Offer';
import { Carrier } from '../domain/Carrier';
import { getTotalWeight } from '../domain/shipmentUtils';
import { EligibilityService } from './eligibilityService';
import { ScoringService } from './scoringService';

export class ShipmentService {
  constructor(
    private carriers: Carrier[],
    private eligibilityService: EligibilityService,
    private scoringService: ScoringService,
  ) {}

  /**
   * Given a shipment, return ranked offers from eligible carriers.
   */
  getOffers(shipment: Shipment): Offer[] {
    const unscoredOffers = this.carriers
      .filter(carrier => this.eligibilityService.isEligible(carrier, shipment))
      .map(carrier => this.buildUnscoredOffer(carrier, shipment));

    return this.scoringService.scoreOffers(unscoredOffers);
  }

  /**
   * Build an unscored offer from an eligible carrier and shipment.
   */
  private buildUnscoredOffer(carrier: Carrier, shipment: Shipment): UnscoredOffer {
    const totalWeight = getTotalWeight(shipment);
    return {
      carrierName: carrier.name,
      cost: totalWeight * carrier.costPerKg,
      deliveryDays: carrier.deliveryDays,
      environmentalImpact: carrier.environmentalImpact,
    };
  }
}
