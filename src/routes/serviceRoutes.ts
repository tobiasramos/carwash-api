import { Router } from 'express';
import { ServiceController } from '../controllers/serviceController';
import { ensureAuthenticated } from '../middlewares/authMiddleware';
import { ensureAdmin } from '../middlewares/roleMiddleware';
import { validateBody } from '../middlewares/validateMiddleware';
import { createServiceSchema } from '../schemas/serviceSchema';

const router = Router();
const serviceController = new ServiceController();

router.get('/', serviceController.list);

router.post('/', ensureAuthenticated, ensureAdmin, validateBody(createServiceSchema), serviceController.create);
router.delete('/:id', ensureAuthenticated, ensureAdmin, serviceController.delete);

export default router;