import {Package} from "./Package";


/**
 * Compute the volume of a single package in cm³.
 */
export function getPackageVolume(pkg: Package): number {
  return pkg.dimensions.width * pkg.dimensions.height * pkg.dimensions.length;
}