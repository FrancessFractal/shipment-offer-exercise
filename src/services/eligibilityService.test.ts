import { describe, it, expect } from 'vitest';
import { EligibilityService } from './eligibilityService';
import { Shipment } from '../domain/Shipment';
import { EligibilityRule } from '../domain/EligibilityRule';

const service = new EligibilityService();

/* ------------------------------------------------------------------ */
/*  Helper: a baseline shipment that all tests can tweak as needed     */
/* ------------------------------------------------------------------ */

const baseShipment: Shipment = {
  originAddress: { country: 'SE' },
  destinationAddress: { country: 'NO' },
  packages: [
    {
      quantity: 1,
      weight: 50,
      dimensions: { width: 30, height: 20, length: 10 },
    },
  ],
};

/* ------------------------------------------------------------------ */
/*  originCountry                                                      */
/* ------------------------------------------------------------------ */

describe('originCountry rule', () => {
  const rule: EligibilityRule = { scope: 'shipment', type: 'originCountry', value: 'SE' };

  it('is eligible when origin country matches', () => {
    const result = service.checkEligibility(rule, baseShipment);
    expect(result.eligible).toBe(true);
    expect(result.failedReasons).toEqual([]);
  });

  it('is not eligible when origin country does not match', () => {
    const shipment: Shipment = {
      ...baseShipment,
      originAddress: { country: 'FI' },
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(false);
    expect(result.failedReasons.length).toBeGreaterThan(0);
  });

  it('comparison is case-sensitive', () => {
    const shipment: Shipment = {
      ...baseShipment,
      originAddress: { country: 'se' },
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(false);
  });
});

/* ------------------------------------------------------------------ */
/*  destinationCountry                                                 */
/* ------------------------------------------------------------------ */

describe('destinationCountry rule', () => {
  const rule: EligibilityRule = { scope: 'shipment', type: 'destinationCountry', value: 'NO' };

  it('is eligible when destination country matches', () => {
    const result = service.checkEligibility(rule, baseShipment);
    expect(result.eligible).toBe(true);
    expect(result.failedReasons).toEqual([]);
  });

  it('is not eligible when destination country does not match', () => {
    const shipment: Shipment = {
      ...baseShipment,
      destinationAddress: { country: 'DK' },
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(false);
    expect(result.failedReasons.length).toBeGreaterThan(0);
  });
});

/* ------------------------------------------------------------------ */
/*  maxTotalWeight                                                     */
/* ------------------------------------------------------------------ */

describe('maxTotalWeight rule', () => {
  const rule: EligibilityRule = { scope: 'shipment', type: 'maxTotalWeight', value: 100 };

  it('is eligible when total weight is below the limit', () => {
    const shipment: Shipment = {
      ...baseShipment,
      packages: [{ quantity: 1, weight: 50, dimensions: { width: 10, height: 10, length: 10 } }],
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(true);
    expect(result.failedReasons).toEqual([]);
  });

  it('is eligible when total weight is exactly at the limit', () => {
    const shipment: Shipment = {
      ...baseShipment,
      packages: [{ quantity: 1, weight: 100, dimensions: { width: 10, height: 10, length: 10 } }],
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(true);
    expect(result.failedReasons).toEqual([]);
  });

  it('is not eligible when total weight exceeds the limit', () => {
    const shipment: Shipment = {
      ...baseShipment,
      packages: [{ quantity: 1, weight: 150, dimensions: { width: 10, height: 10, length: 10 } }],
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(false);
    expect(result.failedReasons.length).toBeGreaterThan(0);
  });

  it('accounts for quantity when computing total weight', () => {
    const shipment: Shipment = {
      ...baseShipment,
      packages: [{ quantity: 3, weight: 40, dimensions: { width: 10, height: 10, length: 10 } }],
    };
    // total = 3 * 40 = 120 > 100
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(false);
  });

  it('sums weight across multiple packages', () => {
    const shipment: Shipment = {
      ...baseShipment,
      packages: [
        { quantity: 1, weight: 60, dimensions: { width: 10, height: 10, length: 10 } },
        { quantity: 1, weight: 50, dimensions: { width: 10, height: 10, length: 10 } },
      ],
    };
    // total = 60 + 50 = 110 > 100
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(false);
  });
});

/* ------------------------------------------------------------------ */
/*  minWeight (package scope)                                          */
/* ------------------------------------------------------------------ */

describe('minWeight rule', () => {
  const rule: EligibilityRule = { scope: 'package', type: 'minWeight', value: 20 };

  it('is eligible when all packages meet the minimum weight', () => {
    const shipment: Shipment = {
      ...baseShipment,
      packages: [{ quantity: 1, weight: 25, dimensions: { width: 10, height: 10, length: 10 } }],
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(true);
    expect(result.failedReasons).toEqual([]);
  });

  it('is eligible when package weight is exactly at the minimum', () => {
    const shipment: Shipment = {
      ...baseShipment,
      packages: [{ quantity: 1, weight: 20, dimensions: { width: 10, height: 10, length: 10 } }],
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(true);
    expect(result.failedReasons).toEqual([]);
  });

  it('is not eligible when a package is below the minimum weight', () => {
    const shipment: Shipment = {
      ...baseShipment,
      packages: [{ quantity: 1, weight: 10, dimensions: { width: 10, height: 10, length: 10 } }],
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(false);
    expect(result.failedReasons.length).toBeGreaterThan(0);
  });

  it('is not eligible when any one of multiple packages is below minimum', () => {
    const shipment: Shipment = {
      ...baseShipment,
      packages: [
        { quantity: 1, weight: 25, dimensions: { width: 10, height: 10, length: 10 } },
        { quantity: 1, weight: 15, dimensions: { width: 10, height: 10, length: 10 } },
      ],
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(false);
  });
});

/* ------------------------------------------------------------------ */
/*  maxWeight (package scope)                                          */
/* ------------------------------------------------------------------ */

describe('maxWeight rule', () => {
  const rule: EligibilityRule = { scope: 'package', type: 'maxWeight', value: 200 };

  it('is eligible when all packages are within max weight', () => {
    const shipment: Shipment = {
      ...baseShipment,
      packages: [{ quantity: 1, weight: 100, dimensions: { width: 10, height: 10, length: 10 } }],
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(true);
    expect(result.failedReasons).toEqual([]);
  });

  it('is eligible when package weight is exactly at the max', () => {
    const shipment: Shipment = {
      ...baseShipment,
      packages: [{ quantity: 1, weight: 200, dimensions: { width: 10, height: 10, length: 10 } }],
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(true);
    expect(result.failedReasons).toEqual([]);
  });

  it('is not eligible when a package exceeds max weight', () => {
    const shipment: Shipment = {
      ...baseShipment,
      packages: [{ quantity: 1, weight: 250, dimensions: { width: 10, height: 10, length: 10 } }],
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(false);
    expect(result.failedReasons.length).toBeGreaterThan(0);
  });

  it('is not eligible when any one of multiple packages exceeds max weight', () => {
    const shipment: Shipment = {
      ...baseShipment,
      packages: [
        { quantity: 1, weight: 100, dimensions: { width: 10, height: 10, length: 10 } },
        { quantity: 1, weight: 250, dimensions: { width: 10, height: 10, length: 10 } },
      ],
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(false);
  });
});

/* ------------------------------------------------------------------ */
/*  maxVolume (package scope)                                          */
/* ------------------------------------------------------------------ */

describe('maxVolume rule', () => {
  const rule: EligibilityRule = { scope: 'package', type: 'maxVolume', value: 2000 };

  it('is eligible when all packages are within max volume', () => {
    // volume = 10 * 10 * 10 = 1000 <= 2000
    const shipment: Shipment = {
      ...baseShipment,
      packages: [{ quantity: 1, weight: 50, dimensions: { width: 10, height: 10, length: 10 } }],
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(true);
    expect(result.failedReasons).toEqual([]);
  });

  it('is eligible when package volume is exactly at the max', () => {
    // volume = 20 * 10 * 10 = 2000 <= 2000
    const shipment: Shipment = {
      ...baseShipment,
      packages: [{ quantity: 1, weight: 50, dimensions: { width: 20, height: 10, length: 10 } }],
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(true);
    expect(result.failedReasons).toEqual([]);
  });

  it('is not eligible when a package exceeds max volume', () => {
    // volume = 30 * 20 * 10 = 6000 > 2000
    const shipment: Shipment = {
      ...baseShipment,
      packages: [{ quantity: 1, weight: 50, dimensions: { width: 30, height: 20, length: 10 } }],
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(false);
    expect(result.failedReasons.length).toBeGreaterThan(0);
  });

  it('is not eligible when any one of multiple packages exceeds max volume', () => {
    const shipment: Shipment = {
      ...baseShipment,
      packages: [
        { quantity: 1, weight: 50, dimensions: { width: 10, height: 10, length: 10 } },  // 1000 OK
        { quantity: 1, weight: 50, dimensions: { width: 30, height: 20, length: 10 } },  // 6000 too big
      ],
    };
    const result = service.checkEligibility(rule, shipment);
    expect(result.eligible).toBe(false);
  });
});

/* ------------------------------------------------------------------ */
/*  Return-value shape                                                 */
/* ------------------------------------------------------------------ */

describe('EligibilityResult shape', () => {
  it('returns { eligible: true, failedReasons: [] } when the rule passes', () => {
    const rule: EligibilityRule = { scope: 'shipment', type: 'originCountry', value: 'SE' };
    const result = service.checkEligibility(rule, baseShipment);
    expect(result).toEqual({ eligible: true, failedReasons: [] });
  });

  it('returns { eligible: false, failedReasons: [...] } when the rule fails', () => {
    const rule: EligibilityRule = { scope: 'shipment', type: 'originCountry', value: 'US' };
    const result = service.checkEligibility(rule, baseShipment);
    expect(result.eligible).toBe(false);
    expect(Array.isArray(result.failedReasons)).toBe(true);
    expect(result.failedReasons.length).toBeGreaterThan(0);
    // Each reason should be a descriptive string
    for (const reason of result.failedReasons) {
      expect(typeof reason).toBe('string');
      expect(reason.length).toBeGreaterThan(0);
    }
  });
});
