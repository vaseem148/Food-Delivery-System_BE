import { Request, Response } from 'express';
/**
 * GET /api/v1/restaurant/my-restaurant
 */
export declare const getMyRestaurant: (req: Request, res: Response) => Promise<void>;
/**
 * POST /api/v1/restaurant/create
 */
export declare const createRestaurant: (req: Request, res: Response) => Promise<void>;
/**
 * PATCH /api/v1/restaurant/toggle-status
 */
export declare const toggleRestaurantStatus: (req: Request, res: Response) => Promise<void>;
/**
 * GET /api/v1/restaurant/orders
 * Get all orders for the owner's restaurant
 */
export declare const getRestaurantOrders: (req: Request, res: Response) => Promise<void>;
/**
 * PATCH /api/v1/restaurant/orders/:orderId/status
 */
export declare const updateOrderStatus: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=restaurant.controller.d.ts.map