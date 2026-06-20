import { Request } from 'express';

export type UserRole = 'admin' | 'restaurant_owner' | 'rider' | 'customer';

export interface JwtPayload {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  iat?: number;
  exp?: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
