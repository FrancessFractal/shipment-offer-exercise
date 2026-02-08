import { EligibilityRule } from '../domain/EligibilityRule';
import { Package } from '../domain/Package';
import { Shipment } from '../domain/Shipment';

export type EligibilityResult = {
  eligible: boolean;
  failedReasons: string[];
};

/**
 * Evaluate a single shipment-scoped rule.
 * Returns a failure reason string if the rule is violated, or null if it passes.
 */
function evaluateShipmentRule(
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
function evaluatePackageRule(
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
      const volume = pkg.dimensions.width * pkg.dimensions.height * pkg.dimensions.length;
      if (volume > rule.value) {
        return `Package ${packageIndex + 1} volume ${volume} cm³ exceeds maximum of ${rule.value} cm³`;
      }
      return null;
    }
  }
}

/**
 * Check whether a shipment meets an eligibility rule.
 * Returns an EligibilityResult with detailed reasons for any failures.
 */
export function checkEligibility(rule: EligibilityRule, shipment: Shipment): EligibilityResult {
  const failedReasons: string[] = [];

  if (rule.scope === 'shipment') {
    // todo: we should probably relocate this total weight logic for better reuse.
    const totalWeight = shipment.packages.reduce(
      (sum, pkg) => sum + pkg.weight * pkg.quantity,
      0,
    );

    const reason = evaluateShipmentRule(rule, shipment, totalWeight);
    if (reason) {
      failedReasons.push(reason);
    }
  } else if (rule.scope === 'package') {
    for (let i = 0; i < shipment.packages.length; i++) {
      const reason = evaluatePackageRule(rule, shipment.packages[i], i);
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
