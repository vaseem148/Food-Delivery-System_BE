import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { customerOnly } from '../middlewares/role.middleware.js';
import {
  browseRestaurants,
  getRestaurantMenu,
  placeOrder,
  getMyOrders,
  trackOrder,
} from '../controllers/customer.controller.js';

const router = Router();

// Public routes (restaurants browsing does not require auth)
router.get('/restaurants', browseRestaurants);
router.get('/restaurants/:id', getRestaurantMenu);

// Protected customer routes
router.post('/orders', authenticate, customerOnly, placeOrder);
router.get('/orders', authenticate, customerOnly, getMyOrders);
router.get('/orders/:id', authenticate, customerOnly, trackOrder);

export default router;
