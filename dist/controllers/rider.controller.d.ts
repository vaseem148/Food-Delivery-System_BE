import { Request, Response } from 'express';
/**
 * GET /api/v1/rider/available-orders
 * Orders ready for pickup that have no rider assigned yet
 */
export declare const getAvailableOrders: (_req: Request, res: Response) => Promise<void>;
/**
 * POST /api/v1/rider/accept/:orderId
 */
export declare const acceptOrder: (req: Request, res: Response) => Promise<void>;
/**
 * GET /api/v1/rider/my-deliveries
 */
export declare const getMyDeliveries: (req: Request, res: Response) => Promise<void>;
/**
 * POST /api/v1/rider/complete/:orderId
 */
export declare const completeDelivery: (req: Request, res: Response) => Promise<void>;
/**
 * GET /api/v1/rider/earnings
 */
export declare const getEarnings: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=rider.controller.d.ts.map