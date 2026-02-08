import { Router } from 'express';
import { ShipmentController } from '../controllers/shipmentController';
import { validate } from '../middleware/validate';
import { shipmentSchema } from '../validation/shipmentSchema';

const router = Router();
const shipmentController = new ShipmentController();

router.post('/offers', validate(shipmentSchema), shipmentController.getOffers);

export { router as shipmentRoutes };
