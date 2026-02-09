import { Router } from 'express';
import { ShipmentController } from '../controllers/shipmentController';
import { ShipmentService } from '../services/shipmentService';
import { EligibilityService } from '../services/eligibilityService';
import { ScoringService } from '../services/scoringService';
import { carriers } from '../services/carriers';
import { validate } from '../middleware/validate';
import { shipmentSchema } from '../validation/shipmentSchema';

const router = Router();

const eligibilityService = new EligibilityService();
const scoringService = new ScoringService();
const shipmentService = new ShipmentService(carriers, eligibilityService, scoringService);
const shipmentController = new ShipmentController(shipmentService);

router.post('/offers', validate(shipmentSchema), shipmentController.getOffers);

export { router as shipmentRoutes };
