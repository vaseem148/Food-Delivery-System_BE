import { Request, Response } from 'express';
/**
 * POST /api/v1/auth/register
 */
export declare const register: (req: Request, res: Response) => Promise<void>;
/**
 * POST /api/v1/auth/login
 */
export declare const login: (req: Request, res: Response) => Promise<void>;
/**
 * GET /api/v1/auth/me
 */
export declare const getMe: (req: Request, res: Response) => Promise<void>;
/**
 * POST /api/v1/auth/logout (stateless — handled client-side, but acknowledged here)
 */
export declare const logout: (_req: Request, res: Response) => void;
//# sourceMappingURL=auth.controller.d.ts.map