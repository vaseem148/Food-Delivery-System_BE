"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateOrderStatus = exports.getRestaurantOrders = exports.toggleRestaurantStatus = exports.createRestaurant = exports.getMyRestaurant = void 0;
const Restaurant_model_js_1 = require("../models/Restaurant.model.js");
const Order_model_js_1 = require("../models/Order.model.js");
/**
 * GET /api/v1/restaurant/my-restaurant
 */
const getMyRestaurant = async (req, res) => {
    try {
        const restaurant = await Restaurant_model_js_1.Restaurant.findOne({ owner: req.user?.id });
        if (!restaurant) {
            res.status(404).json({ success: false, message: 'No restaurant found for this owner.' });
            return;
        }
        res.status(200).json({ success: true, data: restaurant });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.getMyRestaurant = getMyRestaurant;
/**
 * POST /api/v1/restaurant/create
 */
const createRestaurant = async (req, res) => {
    try {
        const existing = await Restaurant_model_js_1.Restaurant.findOne({ owner: req.user?.id });
        if (existing) {
            res.status(409).json({ success: false, message: 'You already have a registered restaurant.' });
            return;
        }
        const restaurant = await Restaurant_model_js_1.Restaurant.create({ ...req.body, owner: req.user?.id });
        res.status(201).json({ success: true, message: 'Restaurant created.', data: restaurant });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.createRestaurant = createRestaurant;
/**
 * PATCH /api/v1/restaurant/toggle-status
 */
const toggleRestaurantStatus = async (req, res) => {
    try {
        const restaurant = await Restaurant_model_js_1.Restaurant.findOne({ owner: req.user?.id });
        if (!restaurant) {
            res.status(404).json({ success: false, message: 'Restaurant not found.' });
            return;
        }
        restaurant.isOpen = !restaurant.isOpen;
        await restaurant.save();
        res.status(200).json({ success: true, message: `Restaurant is now ${restaurant.isOpen ? 'open' : 'closed'}.`, data: { isOpen: restaurant.isOpen } });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.toggleRestaurantStatus = toggleRestaurantStatus;
/**
 * GET /api/v1/restaurant/orders
 * Get all orders for the owner's restaurant
 */
const getRestaurantOrders = async (req, res) => {
    try {
        const restaurant = await Restaurant_model_js_1.Restaurant.findOne({ owner: req.user?.id });
        if (!restaurant) {
            res.status(404).json({ success: false, message: 'Restaurant not found.' });
            return;
        }
        const { status } = req.query;
        const query = { restaurant: restaurant._id };
        if (status)
            query.status = status;
        const orders = await Order_model_js_1.Order.find(query)
            .populate('customer', 'name email phone')
            .populate('rider', 'name phone')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: orders });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.getRestaurantOrders = getRestaurantOrders;
/**
 * PATCH /api/v1/restaurant/orders/:orderId/status
 */
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order_model_js_1.Order.findById(req.params.orderId);
        if (!order) {
            res.status(404).json({ success: false, message: 'Order not found.' });
            return;
        }
        order.status = status;
        order.statusHistory.push({ status, timestamp: new Date() });
        await order.save();
        res.status(200).json({ success: true, message: 'Order status updated.', data: order });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.updateOrderStatus = updateOrderStatus;
//# sourceMappingURL=restaurant.controller.js.map