export type Carrier = {
  name: string;
  costPerKg: number;         // SEK per kg
  deliveryDays: number;
  environmentalImpact: number;
  eligibility: {
    shipment?: {
      originCountry?: string;
      destinationCountry?: string;
      maxWeight?: number;       // kg
    };
    package?: {
      minWeight?: number;       // kg
      maxWeight?: number;       // kg
      maxVolume?: number;       // cm³
    };
  };
};
