import {Package} from "./Package";

export type Shipment = {
  originAddress: {
    country: string;
  };
  destinationAddress: {
    country: string;
  };
  packages: Package[];
};
