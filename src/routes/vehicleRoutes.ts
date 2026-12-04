import { Router } from 'express';
import { VehicleController } from '../controllers/vehicleController';
import { ensureAuthenticated } from '../middlewares/authMiddleware';
import { validateBody } from '../middlewares/validateMiddleware';
import { createVehicleSchema } from '../schemas/vehicleSchema';

const router = Router();
const vehicleController = new VehicleController();

router.use(ensureAuthenticated);

router.post('/', validateBody(createVehicleSchema), vehicleController.create);
router.get('/', vehicleController.listByUser);
router.delete('/:id', vehicleController.delete);

export default router;