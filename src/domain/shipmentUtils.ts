import { Shipment } from './Shipment';

/**
 * Compute total shipment weight, accounting for package quantities.
 */
export function getTotalWeight(shipment: Shipment): number {
  return shipment.packages.reduce(
    (sum, pkg) => sum + pkg.weight * pkg.quantity,
    0,
  );
}
