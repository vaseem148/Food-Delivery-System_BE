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
export declare const requireRole: (...allowedRoles: UserRole[]) => (req: Request, res: Response, next: NextFunction) => void;
/**
 * Convenience pre-built role guards for common use cases.
 */
export declare const adminOnly: (req: Request, res: Response, next: NextFunction) => void;
export declare const restaurantOwnerOnly: (req: Request, res: Response, next: NextFunction) => void;
export declare const riderOnly: (req: Request, res: Response, next: NextFunction) => void;
export declare const customerOnly: (req: Request, res: Response, next: NextFunction) => void;
export declare const staffOnly: (req: Request, res: Response, next: NextFunction) => void;
export declare const operationsOnly: (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=role.middleware.d.ts.map