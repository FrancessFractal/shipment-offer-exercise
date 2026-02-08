import { Carrier } from '../domain/Carrier';

export const carriers: Carrier[] = [
  {
    name: 'DHL',
    costPerKg: 10,
    deliveryDays: 3,
    environmentalImpact: 5,
    rules: [
      { scope: 'shipment', type: 'originCountry', value: 'SE' },
      { scope: 'package', type: 'maxWeight', value: 200 },
    ],
  },
  {
    name: 'Bring',
    costPerKg: 15,
    deliveryDays: 2,
    environmentalImpact: 7,
    rules: [
      { scope: 'package', type: 'minWeight', value: 20 },
      { scope: 'package', type: 'maxWeight', value: 300 },
    ],
  },
  {
    name: 'FedEx Express',
    costPerKg: 33,
    deliveryDays: 1,
    environmentalImpact: 11,
    rules: [
      { scope: 'shipment', type: 'maxTotalWeight', value: 250 },
      { scope: 'package', type: 'maxVolume', value: 2000 },
    ],
  },
  {
    name: 'DSV Green',
    costPerKg: 20,
    deliveryDays: 5,
    environmentalImpact: 1,
    rules: [
      { scope: 'shipment', type: 'destinationCountry', value: 'SE' },
      { scope: 'package', type: 'maxWeight', value: 100 },
    ],
  },
];
