"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.trackOrder = exports.getMyOrders = exports.placeOrder = exports.getRestaurantMenu = exports.browseRestaurants = void 0;
const Restaurant_model_js_1 = require("../models/Restaurant.model.js");
const Order_model_js_1 = require("../models/Order.model.js");
/**
 * GET /api/v1/customer/restaurants
 * Browse open restaurants with optional cuisine filter
 */
const browseRestaurants = async (req, res) => {
    try {
        const { cuisine, search, city } = req.query;
        const query = { isVerified: true };
        if (cuisine)
            query.cuisine = { $in: [cuisine] };
        if (city)
            query['address.city'] = { $regex: city, $options: 'i' };
        if (search)
            query.name = { $regex: search, $options: 'i' };
        const restaurants = await Restaurant_model_js_1.Restaurant.find(query)
            .select('name description cuisine rating deliveryFee estimatedDeliveryTime isOpen logo coverImage address')
            .sort({ rating: -1, isOpen: -1 });
        res.status(200).json({ success: true, data: restaurants });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.browseRestaurants = browseRestaurants;
/**
 * GET /api/v1/customer/restaurants/:id
 */
const getRestaurantMenu = async (req, res) => {
    try {
        const restaurant = await Restaurant_model_js_1.Restaurant.findById(req.params.id).select('-owner -commissionRate -totalRevenue');
        if (!restaurant) {
            res.status(404).json({ success: false, message: 'Restaurant not found.' });
            return;
        }
        res.status(200).json({ success: true, data: restaurant });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.getRestaurantMenu = getRestaurantMenu;
/**
 * POST /api/v1/customer/orders
 * Place a new order
 */
const placeOrder = async (req, res) => {
    try {
        const { restaurantId, items, deliveryAddress, paymentMethod, specialInstructions } = req.body;
        const restaurant = await Restaurant_model_js_1.Restaurant.findById(restaurantId);
        if (!restaurant || !restaurant.isOpen) {
            res.status(400).json({ success: false, message: 'Restaurant is not available.' });
            return;
        }
        const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
        const total = subtotal + restaurant.deliveryFee + subtotal * 0.08; // 8% tax
        const order = await Order_model_js_1.Order.create({
            customer: req.user?.id,
            restaurant: restaurantId,
            items,
            subtotal,
            deliveryFee: restaurant.deliveryFee,
            tax: subtotal * 0.08,
            total,
            deliveryAddress,
            paymentMethod,
            specialInstructions,
            estimatedDeliveryTime: new Date(Date.now() + restaurant.estimatedDeliveryTime * 60000),
            statusHistory: [{ status: 'pending', timestamp: new Date() }],
        });
        await order.populate('restaurant', 'name estimatedDeliveryTime');
        res.status(201).json({ success: true, message: 'Order placed successfully!', data: order });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.placeOrder = placeOrder;
/**
 * GET /api/v1/customer/orders
 */
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order_model_js_1.Order.find({ customer: req.user?.id })
            .populate('restaurant', 'name logo')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: orders });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.getMyOrders = getMyOrders;
/**
 * GET /api/v1/customer/orders/:id
 */
const trackOrder = async (req, res) => {
    try {
        const order = await Order_model_js_1.Order.findOne({ _id: req.params.id, customer: req.user?.id })
            .populate('restaurant', 'name address phone')
            .populate('rider', 'name phone');
        if (!order) {
            res.status(404).json({ success: false, message: 'Order not found.' });
            return;
        }
        res.status(200).json({ success: true, data: order });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.trackOrder = trackOrder;
//# sourceMappingURL=customer.controller.js.map