"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllRestaurants = exports.toggleUserStatus = exports.getAllUsers = exports.getDashboardStats = void 0;
const User_model_js_1 = require("../models/User.model.js");
const Order_model_js_1 = require("../models/Order.model.js");
const Restaurant_model_js_1 = require("../models/Restaurant.model.js");
/**
 * GET /api/v1/admin/dashboard
 * Returns platform-wide analytics for the master admin bento grid.
 */
const getDashboardStats = async (_req, res) => {
    try {
        const [totalUsers, totalOrders, totalRestaurants, activeRiders, recentOrders, usersByRole, ordersByStatus,] = await Promise.all([
            User_model_js_1.User.countDocuments({ isActive: true }),
            Order_model_js_1.Order.countDocuments(),
            Restaurant_model_js_1.Restaurant.countDocuments(),
            User_model_js_1.User.countDocuments({ role: 'rider', isActive: true }),
            Order_model_js_1.Order.find()
                .sort({ createdAt: -1 })
                .limit(10)
                .populate('customer', 'name email')
                .populate('restaurant', 'name'),
            User_model_js_1.User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
            Order_model_js_1.Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
        ]);
        const revenueData = await Order_model_js_1.Order.aggregate([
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
    }
    catch (error) {
        console.error('[ADMIN] Dashboard error:', error);
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.getDashboardStats = getDashboardStats;
/**
 * GET /api/v1/admin/users
 */
const getAllUsers = async (req, res) => {
    try {
        const { role, page = 1, limit = 20, search } = req.query;
        const query = {};
        if (role)
            query.role = role;
        if (search)
            query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
        const users = await User_model_js_1.User.find(query)
            .select('-password')
            .skip((+page - 1) * +limit)
            .limit(+limit)
            .sort({ createdAt: -1 });
        const total = await User_model_js_1.User.countDocuments(query);
        res.status(200).json({ success: true, data: { users, total, page: +page, pages: Math.ceil(total / +limit) } });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.getAllUsers = getAllUsers;
/**
 * PATCH /api/v1/admin/users/:id/status
 */
const toggleUserStatus = async (req, res) => {
    try {
        const user = await User_model_js_1.User.findById(req.params.id);
        if (!user) {
            res.status(404).json({ success: false, message: 'User not found.' });
            return;
        }
        user.isActive = !user.isActive;
        await user.save({ validateBeforeSave: false });
        res.status(200).json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}.`, data: { isActive: user.isActive } });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.toggleUserStatus = toggleUserStatus;
/**
 * GET /api/v1/admin/restaurants
 */
const getAllRestaurants = async (_req, res) => {
    try {
        const restaurants = await Restaurant_model_js_1.Restaurant.find().populate('owner', 'name email').sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: restaurants });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.getAllRestaurants = getAllRestaurants;
//# sourceMappingURL=admin.controller.js.map