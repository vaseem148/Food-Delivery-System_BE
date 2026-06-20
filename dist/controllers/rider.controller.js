"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getEarnings = exports.completeDelivery = exports.getMyDeliveries = exports.acceptOrder = exports.getAvailableOrders = void 0;
const Order_model_js_1 = require("../models/Order.model.js");
/**
 * GET /api/v1/rider/available-orders
 * Orders ready for pickup that have no rider assigned yet
 */
const getAvailableOrders = async (_req, res) => {
    try {
        const orders = await Order_model_js_1.Order.find({ status: 'ready_for_pickup', rider: { $exists: false } })
            .populate('customer', 'name')
            .populate('restaurant', 'name address')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: orders });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.getAvailableOrders = getAvailableOrders;
/**
 * POST /api/v1/rider/accept/:orderId
 */
const acceptOrder = async (req, res) => {
    try {
        const order = await Order_model_js_1.Order.findById(req.params.orderId);
        if (!order) {
            res.status(404).json({ success: false, message: 'Order not found.' });
            return;
        }
        if (order.rider) {
            res.status(409).json({ success: false, message: 'Order already accepted by another rider.' });
            return;
        }
        order.rider = req.user?.id;
        order.status = 'out_for_delivery';
        order.statusHistory.push({ status: 'out_for_delivery', timestamp: new Date(), note: `Accepted by rider ${req.user?.name}` });
        await order.save();
        res.status(200).json({ success: true, message: 'Order accepted. Safe travels!', data: order });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.acceptOrder = acceptOrder;
/**
 * GET /api/v1/rider/my-deliveries
 */
const getMyDeliveries = async (req, res) => {
    try {
        const { status } = req.query;
        const query = { rider: req.user?.id };
        if (status)
            query.status = status;
        const deliveries = await Order_model_js_1.Order.find(query)
            .populate('customer', 'name phone deliveryAddress')
            .populate('restaurant', 'name address')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: deliveries });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.getMyDeliveries = getMyDeliveries;
/**
 * POST /api/v1/rider/complete/:orderId
 */
const completeDelivery = async (req, res) => {
    try {
        const order = await Order_model_js_1.Order.findOne({ _id: req.params.orderId, rider: req.user?.id });
        if (!order) {
            res.status(404).json({ success: false, message: 'Delivery not found.' });
            return;
        }
        order.status = 'delivered';
        order.actualDeliveryTime = new Date();
        order.paymentStatus = 'paid';
        order.statusHistory.push({ status: 'delivered', timestamp: new Date() });
        await order.save();
        res.status(200).json({ success: true, message: 'Delivery completed!', data: order });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.completeDelivery = completeDelivery;
/**
 * GET /api/v1/rider/earnings
 */
const getEarnings = async (req, res) => {
    try {
        const earnings = await Order_model_js_1.Order.aggregate([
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
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error.' });
    }
};
exports.getEarnings = getEarnings;
//# sourceMappingURL=rider.controller.js.map