import { rateLimit } from 'express-rate-limit';
import { AppError } from '../utils/AppError.js';

/** Slows down password guessing. Only failed attempts count towards the limit. */
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(new AppError(429, 'Too many attempts. Please try again in a few minutes.')),
});
