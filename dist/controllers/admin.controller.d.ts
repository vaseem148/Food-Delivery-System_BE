import { Request, Response } from 'express';
/**
 * GET /api/v1/admin/dashboard
 * Returns platform-wide analytics for the master admin bento grid.
 */
export declare const getDashboardStats: (_req: Request, res: Response) => Promise<void>;
/**
 * GET /api/v1/admin/users
 */
export declare const getAllUsers: (req: Request, res: Response) => Promise<void>;
/**
 * PATCH /api/v1/admin/users/:id/status
 */
export declare const toggleUserStatus: (req: Request, res: Response) => Promise<void>;
/**
 * GET /api/v1/admin/restaurants
 */
export declare const getAllRestaurants: (_req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=admin.controller.d.ts.map