import { Request, Response } from 'express';
import { ShipmentService } from '../services/shipmentService';
import { Shipment } from '../domain/Shipment';

export class ShipmentController {
  constructor(private shipmentService: ShipmentService) {}

  getOffers = async (req: Request, res: Response): Promise<void> => {
    const shipment: Shipment = req.body;
    const offers = this.shipmentService.getOffers(shipment);

    res.json({ offers });
  };
}
