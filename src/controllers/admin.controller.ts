import { Request, Response } from 'express';
import { User } from '../models/User.model.js';
import { Order } from '../models/Order.model.js';
import { Restaurant } from '../models/Restaurant.model.js';

/**
 * GET /api/v1/admin/dashboard
 * Returns platform-wide analytics for the master admin bento grid.
 */
export const getDashboardStats = async (_req: Request, res: Response): Promise<void> => {
  try {
    const [
      totalUsers,
      totalOrders,
      totalRestaurants,
      activeRiders,
      recentOrders,
      usersByRole,
      ordersByStatus,
    ] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Restaurant.countDocuments(),
      User.countDocuments({ role: 'rider', isActive: true }),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('customer', 'name email')
        .populate('restaurant', 'name'),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    const revenueData = await Order.aggregate([
      { $match: { status: 'delivered', paymentStatus: 'paid' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 30 },
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: { totalUsers, totalOrders, totalRestaurants, activeRiders },
        recentOrders,
        usersByRole,
        ordersByStatus,
        revenueData,
      },
    });
  } catch (error) {
    console.error('[ADMIN] Dashboard error:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * GET /api/v1/admin/users
 */
export const getAllUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const { role, page = 1, limit = 20, search } = req.query;
    const query: Record<string, unknown> = {};
    if (role) query.role = role;
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];

    const users = await User.find(query)
      .select('-password')
      .skip((+page - 1) * +limit)
      .limit(+limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.status(200).json({ success: true, data: { users, total, page: +page, pages: Math.ceil(total / +limit) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * PATCH /api/v1/admin/users/:id/status
 */
export const toggleUserStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) { res.status(404).json({ success: false, message: 'User not found.' }); return; }

    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}.`, data: { isActive: user.isActive } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * GET /api/v1/admin/restaurants
 */
export const getAllRestaurants = async (_req: Request, res: Response): Promise<void> => {
  try {
    const restaurants = await Restaurant.find().populate('owner', 'name email').sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: restaurants });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};
