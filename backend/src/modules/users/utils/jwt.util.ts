import jwt from 'jsonwebtoken';
import { env } from '../../../config/env';

export interface AuthTokenPayload {
  sub: string;
  email: string;
  name: string;
  role: 'admin' | 'agent' | 'viewer';
}

export function signAuthToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: '12h',
    issuer: 'pulse-desk',
  });
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET, {
    issuer: 'pulse-desk',
  });

  if (typeof decoded === 'string' || !decoded.sub) {
    throw new Error('Token payload inválido');
  }

  return {
    sub: String(decoded.sub),
    email: String(decoded.email),
    name: String(decoded.name),
    role: decoded.role as AuthTokenPayload['role'],
  };
}
