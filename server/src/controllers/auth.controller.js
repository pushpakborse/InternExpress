import bcrypt from 'bcryptjs';
import { User } from '../models/user.model.js';
import { AppError } from '../utils/AppError.js';
import { clearAuthCookie, setAuthCookie } from '../utils/authToken.js';

const SALT_ROUNDS = 12;
const MONGO_DUPLICATE_KEY = 11000;

// Compared against when the email is unknown, so both cases take the same time
// and response times do not reveal which emails are registered.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', SALT_ROUNDS);

function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

export async function register(req, res) {
  const { name, email, password } = req.body;
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  let user;
  try {
    user = await User.create({ name, email, passwordHash });
  } catch (error) {
    if (error.code === MONGO_DUPLICATE_KEY) {
      const message = 'An account with this email already exists';
      throw new AppError(409, message, { email: message });
    }
    throw error;
  }

  setAuthCookie(res, user.id);
  res.status(201).json({ user: toPublicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');
  const passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !passwordMatches) {
    throw new AppError(401, 'Incorrect email or password');
  }

  setAuthCookie(res, user.id);
  res.json({ user: toPublicUser(user) });
}

export function logout(req, res) {
  clearAuthCookie(res);
  res.status(204).end();
}

export function getCurrentUser(req, res) {
  res.json({ user: toPublicUser(req.user) });
}
