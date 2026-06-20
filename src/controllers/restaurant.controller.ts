import { Request, Response } from 'express';
import { Restaurant } from '../models/Restaurant.model.js';
import { Order } from '../models/Order.model.js';

/**
 * GET /api/v1/restaurant/my-restaurant
 */
export const getMyRestaurant = async (req: Request, res: Response): Promise<void> => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user?.id });
    if (!restaurant) {
      res.status(404).json({ success: false, message: 'No restaurant found for this owner.' });
      return;
    }
    res.status(200).json({ success: true, data: restaurant });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * POST /api/v1/restaurant/create
 */
export const createRestaurant = async (req: Request, res: Response): Promise<void> => {
  try {
    const existing = await Restaurant.findOne({ owner: req.user?.id });
    if (existing) {
      res.status(409).json({ success: false, message: 'You already have a registered restaurant.' });
      return;
    }
    const restaurant = await Restaurant.create({ ...req.body, owner: req.user?.id });
    res.status(201).json({ success: true, message: 'Restaurant created.', data: restaurant });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * PATCH /api/v1/restaurant/toggle-status
 */
export const toggleRestaurantStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user?.id });
    if (!restaurant) { res.status(404).json({ success: false, message: 'Restaurant not found.' }); return; }
    restaurant.isOpen = !restaurant.isOpen;
    await restaurant.save();
    res.status(200).json({ success: true, message: `Restaurant is now ${restaurant.isOpen ? 'open' : 'closed'}.`, data: { isOpen: restaurant.isOpen } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * GET /api/v1/restaurant/orders
 * Get all orders for the owner's restaurant
 */
export const getRestaurantOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user?.id });
    if (!restaurant) { res.status(404).json({ success: false, message: 'Restaurant not found.' }); return; }

    const { status } = req.query;
    const query: Record<string, unknown> = { restaurant: restaurant._id };
    if (status) query.status = status;

    const orders = await Order.find(query)
      .populate('customer', 'name email phone')
      .populate('rider', 'name phone')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * PATCH /api/v1/restaurant/orders/:orderId/status
 */
export const updateOrderStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.orderId);
    if (!order) { res.status(404).json({ success: false, message: 'Order not found.' }); return; }

    order.status = status;
    order.statusHistory.push({ status, timestamp: new Date() });
    await order.save();

    res.status(200).json({ success: true, message: 'Order status updated.', data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};
