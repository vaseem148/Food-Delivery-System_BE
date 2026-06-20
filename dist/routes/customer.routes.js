"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_js_1 = require("../middlewares/auth.middleware.js");
const role_middleware_js_1 = require("../middlewares/role.middleware.js");
const customer_controller_js_1 = require("../controllers/customer.controller.js");
const router = (0, express_1.Router)();
// Public routes (restaurants browsing does not require auth)
router.get('/restaurants', customer_controller_js_1.browseRestaurants);
router.get('/restaurants/:id', customer_controller_js_1.getRestaurantMenu);
// Protected customer routes
router.post('/orders', auth_middleware_js_1.authenticate, role_middleware_js_1.customerOnly, customer_controller_js_1.placeOrder);
router.get('/orders', auth_middleware_js_1.authenticate, role_middleware_js_1.customerOnly, customer_controller_js_1.getMyOrders);
router.get('/orders/:id', auth_middleware_js_1.authenticate, role_middleware_js_1.customerOnly, customer_controller_js_1.trackOrder);
exports.default = router;
//# sourceMappingURL=customer.routes.js.map