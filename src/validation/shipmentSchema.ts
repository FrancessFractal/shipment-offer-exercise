import { z } from 'zod';

const packageSchema = z.object({
  quantity: z.number().int().positive('Quantity must be a positive integer'),
  weight: z.number().positive('Weight must be a positive number'),
  dimensions: z.object({
    width: z.number().positive('Width must be a positive number'),
    height: z.number().positive('Height must be a positive number'),
    length: z.number().positive('Length must be a positive number'),
  }),
});

export const shipmentSchema = z.object({
  originAddress: z.object({
    country: z.string()
      .length(2, 'Origin country should be an ISO country code')
      .toUpperCase(),
  }),
  destinationAddress: z.object({
    country: z.string()
      .length(2, 'Destination country should be an ISO country code')
      .toUpperCase(),
  }),
  packages: z
    .array(packageSchema)
    .nonempty('At least one package is required'),
});
