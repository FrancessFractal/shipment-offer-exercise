import { describe, it, expect } from 'vitest';
import { shipmentSchema } from './shipmentSchema';

const validShipment = {
  originAddress: {
    country: 'SE',
  },
  destinationAddress: {
    country: 'NO',
  },
  packages: [
    {
      quantity: 2,
      weight: 10,
      dimensions: {
        width: 30,
        height: 20,
        length: 40,
      },
    },
  ],
};

describe('shipmentSchema', () => {
  it('accepts a valid shipment', () => {
    expect(() => shipmentSchema.parse(validShipment)).not.toThrow();
  });

  it('accepts a shipment with multiple packages', () => {
    const shipment = {
      ...validShipment,
      packages: [
        { quantity: 1, weight: 5, dimensions: { width: 10, height: 10, length: 10 } },
        { quantity: 3, weight: 20, dimensions: { width: 50, height: 40, length: 60 } },
      ],
    };
    expect(() => shipmentSchema.parse(shipment)).not.toThrow();
  });

  // --- originAddress validation ---

  it('rejects a shipment without originAddress', () => {
    const { originAddress, ...shipment } = validShipment;
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a shipment where originAddress.country is missing', () => {
    const shipment = { ...validShipment, originAddress: {} };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a shipment where originAddress.country is an empty string', () => {
    const shipment = { ...validShipment, originAddress: { country: ''} };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a shipment where originAddress.country is not a string', () => {
    const shipment = { ...validShipment, originAddress: { country: 123 } };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a shipment where originAddress.country is a string longer than 2 characters', () => {
    const shipment = { ...validShipment, originAddress: { country: 'Sweden' } };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  // --- destinationAddress validation ---

  it('rejects a shipment without destinationAddress', () => {
    const { destinationAddress, ...shipment } = validShipment;
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a shipment where destinationAddress.country is missing', () => {
    const shipment = { ...validShipment, destinationAddress: {} };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a shipment where destinationAddress.country is an empty string', () => {
    const shipment = { ...validShipment, destinationAddress: { country: '' } };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a shipment where destinationAddress.country is not a string', () => {
    const shipment = { ...validShipment, destinationAddress: { country: false } };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a shipment where destinationAddress.country is a string longer than 2 characters', () => {
    const shipment = { ...validShipment, destinationAddress: { country: 'Sweden' } };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  // --- packages array validation ---

  it('rejects a shipment without packages', () => {
    const { packages, ...shipment } = validShipment;
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a shipment with an empty packages array', () => {
    const shipment = { ...validShipment, packages: [] };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a shipment where packages is not an array', () => {
    const shipment = { ...validShipment, packages: 'not-an-array' };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  // --- package.weight validation ---

  it('rejects a package with negative weight', () => {
    const shipment = {
      ...validShipment,
      packages: [{ ...validShipment.packages[0], weight: -5 }],
    };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a package with non-numeric weight', () => {
    const shipment = {
      ...validShipment,
      packages: [{ ...validShipment.packages[0], weight: 'heavy' }],
    };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a package with missing weight', () => {
    const { weight, ...pkg } = validShipment.packages[0];
    const shipment = { ...validShipment, packages: [pkg] };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  // --- package.quantity validation ---

  it('rejects a package with zero quantity', () => {
    const shipment = {
      ...validShipment,
      packages: [{ ...validShipment.packages[0], quantity: 0 }],
    };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a package with negative quantity', () => {
    const shipment = {
      ...validShipment,
      packages: [{ ...validShipment.packages[0], quantity: -1 }],
    };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a package with non-integer quantity', () => {
    const shipment = {
      ...validShipment,
      packages: [{ ...validShipment.packages[0], quantity: 1.5 }],
    };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  // --- package.dimensions validation ---

  it('rejects a package with missing dimensions', () => {
    const { dimensions, ...pkg } = validShipment.packages[0];
    const shipment = { ...validShipment, packages: [pkg] };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a package with negative dimension (width)', () => {
    const shipment = {
      ...validShipment,
      packages: [
        {
          ...validShipment.packages[0],
          dimensions: { width: -1, height: 20, length: 40 },
        },
      ],
    };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a package with negative dimension (height)', () => {
    const shipment = {
      ...validShipment,
      packages: [
        {
          ...validShipment.packages[0],
          dimensions: { width: 30, height: -1, length: 40 },
        },
      ],
    };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a package with negative dimension (length)', () => {
    const shipment = {
      ...validShipment,
      packages: [
        {
          ...validShipment.packages[0],
          dimensions: { width: 30, height: 20, length: -1 },
        },
      ],
    };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  it('rejects a package with non-numeric dimension', () => {
    const shipment = {
      ...validShipment,
      packages: [
        {
          ...validShipment.packages[0],
          dimensions: { width: 'wide', height: 20, length: 40 },
        },
      ],
    };
    expect(() => shipmentSchema.parse(shipment)).toThrow();
  });

  // --- extra fields ---

  it('strips unknown top-level fields', () => {
    const shipment = { ...validShipment, extraField: 'unexpected' };
    const result = shipmentSchema.parse(shipment);
    expect(result).not.toHaveProperty('extraField');
  });
});
