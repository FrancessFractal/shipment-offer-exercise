import { Carrier } from '../domain/Carrier';

export const carriers: Carrier[] = [
  {
    name: 'DHL',
    costPerKg: 10,
    deliveryDays: 3,
    environmentalImpact: 5,
    eligibility: {
      shipment: {
        originCountry: 'SE',
      },
      package: {
        maxWeight: 200,
      },
    },
  },
  {
    name: 'Bring',
    costPerKg: 15,
    deliveryDays: 2,
    environmentalImpact: 7,
    eligibility: {
      package: {
        minWeight: 20,
        maxWeight: 300,
      },
    },
  },
  {
    name: 'FedEx Express',
    costPerKg: 33,
    deliveryDays: 1,
    environmentalImpact: 11,
    eligibility: {
      shipment: {
        maxWeight: 250,
      },
      package: {
        maxVolume: 2000,
      },
    },
  },
  {
    name: 'DSV Green',
    costPerKg: 20,
    deliveryDays: 5,
    environmentalImpact: 1,
    eligibility: {
      shipment: {
        destinationCountry: 'SE',
      },
      package: {
        maxWeight: 100,
      },
    },
  },
];
