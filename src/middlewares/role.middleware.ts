import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../types/express.js';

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
export const requireRole = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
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
      console.warn(
        `🚫 [RBAC] Unauthorized access attempt — User: ${email} (${id}), Role: "${role}", ` +
          `Required: [${allowedRoles.join(', ')}], Path: ${req.method} ${req.path}`
      );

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

/**
 * Convenience pre-built role guards for common use cases.
 */
export const adminOnly = requireRole('admin');
export const restaurantOwnerOnly = requireRole('restaurant_owner');
export const riderOnly = requireRole('rider');
export const customerOnly = requireRole('customer');
export const staffOnly = requireRole('admin', 'restaurant_owner');
export const operationsOnly = requireRole('admin', 'restaurant_owner', 'rider');
