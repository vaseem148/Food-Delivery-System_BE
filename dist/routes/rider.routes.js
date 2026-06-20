"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_js_1 = require("../middlewares/auth.middleware.js");
const role_middleware_js_1 = require("../middlewares/role.middleware.js");
const rider_controller_js_1 = require("../controllers/rider.controller.js");
const router = (0, express_1.Router)();
router.use(auth_middleware_js_1.authenticate, role_middleware_js_1.riderOnly);
router.get('/available-orders', rider_controller_js_1.getAvailableOrders);
router.post('/accept/:orderId', rider_controller_js_1.acceptOrder);
router.get('/my-deliveries', rider_controller_js_1.getMyDeliveries);
router.post('/complete/:orderId', rider_controller_js_1.completeDelivery);
router.get('/earnings', rider_controller_js_1.getEarnings);
exports.default = router;
//# sourceMappingURL=rider.routes.js.map