"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_middleware_js_1 = require("../middlewares/auth.middleware.js");
const role_middleware_js_1 = require("../middlewares/role.middleware.js");
const admin_controller_js_1 = require("../controllers/admin.controller.js");
const router = (0, express_1.Router)();
// All admin routes require authentication + admin role
router.use(auth_middleware_js_1.authenticate, role_middleware_js_1.adminOnly);
router.get('/dashboard', admin_controller_js_1.getDashboardStats);
router.get('/users', admin_controller_js_1.getAllUsers);
router.patch('/users/:id/status', admin_controller_js_1.toggleUserStatus);
router.get('/restaurants', admin_controller_js_1.getAllRestaurants);
exports.default = router;
//# sourceMappingURL=admin.routes.js.map