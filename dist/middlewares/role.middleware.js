"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.operationsOnly = exports.staffOnly = exports.customerOnly = exports.riderOnly = exports.restaurantOwnerOnly = exports.adminOnly = exports.requireRole = void 0;
/**
 * Role-Based Access Control (RBAC) Middleware
 *
 * Factory function that returns an Express middleware enforcing role permissions.
 * Must be used AFTER the `authenticate` middleware (which populates req.user).
 *
 * Usage:
 *   router.get('/admin-only', authenticate, requireRole('admin'), handler);
 *   router.get('/multi-role', authenticate, requireRole('admin', 'restaurant_owner'), handler);
 *
 * Returns 403 Forbidden if:
 *   - req.user is not set (authenticate middleware skipped)
 *   - req.user.role is not in the allowed roles list
 */
const requireRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Authentication required. Please log in.',
            });
            return;
        }
        const { role, email, id } = req.user;
        if (!allowedRoles.includes(role)) {
            // Log unauthorized access attempt
            console.warn(`🚫 [RBAC] Unauthorized access attempt — User: ${email} (${id}), Role: "${role}", ` +
                `Required: [${allowedRoles.join(', ')}], Path: ${req.method} ${req.path}`);
            res.status(403).json({
                success: false,
                message: `Access forbidden. This resource requires one of the following roles: [${allowedRoles.join(', ')}].`,
                yourRole: role,
                requiredRoles: allowedRoles,
            });
            return;
        }
        next();
    };
};
exports.requireRole = requireRole;
/**
 * Convenience pre-built role guards for common use cases.
 */
exports.adminOnly = (0, exports.requireRole)('admin');
exports.restaurantOwnerOnly = (0, exports.requireRole)('restaurant_owner');
exports.riderOnly = (0, exports.requireRole)('rider');
exports.customerOnly = (0, exports.requireRole)('customer');
exports.staffOnly = (0, exports.requireRole)('admin', 'restaurant_owner');
exports.operationsOnly = (0, exports.requireRole)('admin', 'restaurant_owner', 'rider');
//# sourceMappingURL=role.middleware.js.map