import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { restaurantOwnerOnly } from '../middlewares/role.middleware.js';
import {
  getMyRestaurant,
  createRestaurant,
  toggleRestaurantStatus,
  getRestaurantOrders,
  updateOrderStatus,
} from '../controllers/restaurant.controller.js';

const router = Router();

router.use(authenticate, restaurantOwnerOnly);

router.get('/my-restaurant', getMyRestaurant);
router.post('/create', createRestaurant);
router.patch('/toggle-status', toggleRestaurantStatus);
router.get('/orders', getRestaurantOrders);
router.patch('/orders/:orderId/status', updateOrderStatus);

export default router;
