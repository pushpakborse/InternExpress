import { User } from '../models/user.model.js';
import { AppError } from '../utils/AppError.js';
import { AUTH_COOKIE, readUserId } from '../utils/authToken.js';

export async function requireAuth(req, res, next) {
  const userId = readUserId(req.cookies[AUTH_COOKIE]);
  const user = userId && (await User.findById(userId));
  if (!user) {
    throw new AppError(401, 'Please log in to continue');
  }

  req.user = user;
  next();
}
