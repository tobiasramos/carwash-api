import { Router } from 'express';
import { AppointmentController } from '../controllers/appointmentController';
import { ensureAuthenticated } from '../middlewares/authMiddleware';
import { validateBody } from '../middlewares/validateMiddleware';
import { createAppointmentSchema, updateAppointmentStatusSchema } from '../schemas/appointmentSchema';

const router = Router();
const appointmentController = new AppointmentController();

router.use(ensureAuthenticated);

router.post('/', validateBody(createAppointmentSchema), appointmentController.create);
router.get('/', appointmentController.list);
router.patch('/:id/status', validateBody(updateAppointmentStatusSchema), appointmentController.updateStatus);

export default router;