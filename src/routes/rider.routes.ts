import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { riderOnly } from '../middlewares/role.middleware.js';
import {
  getAvailableOrders,
  acceptOrder,
  getMyDeliveries,
  completeDelivery,
  getEarnings,
} from '../controllers/rider.controller.js';

const router = Router();

router.use(authenticate, riderOnly);

router.get('/available-orders', getAvailableOrders);
router.post('/accept/:orderId', acceptOrder);
router.get('/my-deliveries', getMyDeliveries);
router.post('/complete/:orderId', completeDelivery);
router.get('/earnings', getEarnings);

export default router;
