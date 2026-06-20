import { Request, Response, NextFunction } from 'express';
/**
 * Authentication Middleware
 * Verifies the JWT token from the Authorization header and attaches
 * the decoded user payload to req.user for downstream use.
 */
export declare const authenticate: (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.middleware.d.ts.map