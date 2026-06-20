import { Request, Response } from 'express';
import { Order } from '../models/Order.model.js';

/**
 * GET /api/v1/rider/available-orders
 * Orders ready for pickup that have no rider assigned yet
 */
export const getAvailableOrders = async (_req: Request, res: Response): Promise<void> => {
  try {
    const orders = await Order.find({ status: 'ready_for_pickup', rider: { $exists: false } })
      .populate('customer', 'name')
      .populate('restaurant', 'name address')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * POST /api/v1/rider/accept/:orderId
 */
export const acceptOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) { res.status(404).json({ success: false, message: 'Order not found.' }); return; }
    if (order.rider) { res.status(409).json({ success: false, message: 'Order already accepted by another rider.' }); return; }

    order.rider = req.user?.id as unknown as typeof order.rider;
    order.status = 'out_for_delivery';
    order.statusHistory.push({ status: 'out_for_delivery', timestamp: new Date(), note: `Accepted by rider ${req.user?.name}` });
    await order.save();

    res.status(200).json({ success: true, message: 'Order accepted. Safe travels!', data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * GET /api/v1/rider/my-deliveries
 */
export const getMyDeliveries = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status } = req.query;
    const query: Record<string, unknown> = { rider: req.user?.id };
    if (status) query.status = status;

    const deliveries = await Order.find(query)
      .populate('customer', 'name phone deliveryAddress')
      .populate('restaurant', 'name address')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: deliveries });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * POST /api/v1/rider/complete/:orderId
 */
export const completeDelivery = async (req: Request, res: Response): Promise<void> => {
  try {
    const order = await Order.findOne({ _id: req.params.orderId, rider: req.user?.id });
    if (!order) { res.status(404).json({ success: false, message: 'Delivery not found.' }); return; }

    order.status = 'delivered';
    order.actualDeliveryTime = new Date();
    order.paymentStatus = 'paid';
    order.statusHistory.push({ status: 'delivered', timestamp: new Date() });
    await order.save();

    res.status(200).json({ success: true, message: 'Delivery completed!', data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * GET /api/v1/rider/earnings
 */
export const getEarnings = async (req: Request, res: Response): Promise<void> => {
  try {
    const earnings = await Order.aggregate([
      { $match: { rider: req.user?.id, status: 'delivered' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          totalEarnings: { $sum: { $multiply: ['$deliveryFee', 0.8] } }, // rider gets 80% of delivery fee
          totalDeliveries: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 6 },
    ]);
    res.status(200).json({ success: true, data: earnings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};
