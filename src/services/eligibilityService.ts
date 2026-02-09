import { Carrier } from '../domain/Carrier';
import { EligibilityRule } from '../domain/EligibilityRule';
import { Package } from '../domain/Package';
import { Shipment } from '../domain/Shipment';
import { getTotalWeight } from '../domain/shipmentUtils';
import { getPackageVolume } from '../domain/packageUtils';

export type EligibilityResult = {
  eligible: boolean;
  failedReasons: string[];
};

export class EligibilityService {
  /**
   * Check whether a carrier is eligible for a given shipment.
   * A carrier is ineligible if ANY of its rules are violated.
   */
  isEligible(carrier: Carrier, shipment: Shipment): boolean {
    return carrier.rules.every(rule => this.checkEligibility(rule, shipment).eligible);
  }

  /**
   * Check whether a shipment meets an eligibility rule.
   * Returns an EligibilityResult with detailed reasons for any failures.
   */
  checkEligibility(rule: EligibilityRule, shipment: Shipment): EligibilityResult {
    const failedReasons: string[] = [];

    if (rule.scope === 'shipment') {
      const totalWeight = getTotalWeight(shipment);
      const reason = this.evaluateShipmentRule(rule, shipment, totalWeight);
      if (reason) {
        failedReasons.push(reason);
      }
    } else if (rule.scope === 'package') {
      for (let i = 0; i < shipment.packages.length; i++) {
        const reason = this.evaluatePackageRule(rule, shipment.packages[i], i);
        if (reason) {
          failedReasons.push(reason);
        }
      }
    }

    return {
      eligible: failedReasons.length === 0,
      failedReasons,
    };
  }

  /**
   * Evaluate a single shipment-scoped rule.
   * Returns a failure reason string if the rule is violated, or null if it passes.
   */
  private evaluateShipmentRule(
    rule: Extract<EligibilityRule, { scope: 'shipment' }>,
    shipment: Shipment,
    totalWeight: number,
  ): string | null {
    switch (rule.type) {
      case 'originCountry':
        if (shipment.originAddress.country !== rule.value) {
          return `Origin country must be ${rule.value}, got ${shipment.originAddress.country}`;
        }
        return null;

      case 'destinationCountry':
        if (shipment.destinationAddress.country !== rule.value) {
          return `Destination country must be ${rule.value}, got ${shipment.destinationAddress.country}`;
        }
        return null;

      case 'maxTotalWeight':
        if (totalWeight > rule.value) {
          return `Total shipment weight ${totalWeight} kg exceeds maximum of ${rule.value} kg`;
        }
        return null;
    }
  }

  /**
   * Evaluate a single package-scoped rule against one package.
   * Returns a failure reason string if the rule is violated, or null if it passes.
   */
  private evaluatePackageRule(
    rule: Extract<EligibilityRule, { scope: 'package' }>,
    pkg: Package,
    packageIndex: number,
  ): string | null {
    switch (rule.type) {
      case 'minWeight':
        if (pkg.weight < rule.value) {
          return `Package ${packageIndex + 1} weight ${pkg.weight} kg is below minimum of ${rule.value} kg`;
        }
        return null;

      case 'maxWeight':
        if (pkg.weight > rule.value) {
          return `Package ${packageIndex + 1} weight ${pkg.weight} kg exceeds maximum of ${rule.value} kg`;
        }
        return null;

      case 'maxVolume': {
        const volume = getPackageVolume(pkg);
        if (volume > rule.value) {
          return `Package ${packageIndex + 1} volume ${volume} cm³ exceeds maximum of ${rule.value} cm³`;
        }
        return null;
      }
    }
  }
}
