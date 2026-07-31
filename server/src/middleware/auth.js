import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

const jwtSecret = () => process.env.JWT_SECRET || 'crustcraft-local-development-secret-change-in-production';

export async function protect(req, res, next) {
  try {
    const authorization = req.headers.authorization || '';
    if (!authorization.startsWith('Bearer ')) return res.status(401).json({ message: 'Authentication required' });
    const payload = jwt.verify(authorization.slice(7), jwtSecret());
    req.user = await User.findById(payload.id);
    if (!req.user) return res.status(401).json({ message: 'Account not found' });
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export const authorize = (...roles) => (req, res, next) => (
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'Insufficient permissions' })
);
