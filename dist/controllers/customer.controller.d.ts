import { Request, Response } from 'express';
/**
 * GET /api/v1/customer/restaurants
 * Browse open restaurants with optional cuisine filter
 */
export declare const browseRestaurants: (req: Request, res: Response) => Promise<void>;
/**
 * GET /api/v1/customer/restaurants/:id
 */
export declare const getRestaurantMenu: (req: Request, res: Response) => Promise<void>;
/**
 * POST /api/v1/customer/orders
 * Place a new order
 */
export declare const placeOrder: (req: Request, res: Response) => Promise<void>;
/**
 * GET /api/v1/customer/orders
 */
export declare const getMyOrders: (req: Request, res: Response) => Promise<void>;
/**
 * GET /api/v1/customer/orders/:id
 */
export declare const trackOrder: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=customer.controller.d.ts.map