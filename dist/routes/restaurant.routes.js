"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_js_1 = require("../middlewares/auth.middleware.js");
const role_middleware_js_1 = require("../middlewares/role.middleware.js");
const restaurant_controller_js_1 = require("../controllers/restaurant.controller.js");
const router = (0, express_1.Router)();
router.use(auth_middleware_js_1.authenticate, role_middleware_js_1.restaurantOwnerOnly);
router.get('/my-restaurant', restaurant_controller_js_1.getMyRestaurant);
router.post('/create', restaurant_controller_js_1.createRestaurant);
router.patch('/toggle-status', restaurant_controller_js_1.toggleRestaurantStatus);
router.get('/orders', restaurant_controller_js_1.getRestaurantOrders);
router.patch('/orders/:orderId/status', restaurant_controller_js_1.updateOrderStatus);
exports.default = router;
//# sourceMappingURL=restaurant.routes.js.map