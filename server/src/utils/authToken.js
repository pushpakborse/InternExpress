import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const ALGORITHM = 'HS256';
const LIFETIME_SECONDS = 7 * 24 * 60 * 60;

export const AUTH_COOKIE = 'token';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.isProduction,
};

export function setAuthCookie(res, userId) {
  const token = jwt.sign({}, env.jwtSecret, {
    algorithm: ALGORITHM,
    subject: String(userId),
    expiresIn: LIFETIME_SECONDS,
  });
  res.cookie(AUTH_COOKIE, token, { ...cookieOptions, maxAge: LIFETIME_SECONDS * 1000 });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, cookieOptions);
}

/** Returns the user id, or null if the token is missing, invalid or expired. */
export function readUserId(token) {
  try {
    return jwt.verify(token, env.jwtSecret, { algorithms: [ALGORITHM] }).sub;
  } catch {
    return null;
  }
}
