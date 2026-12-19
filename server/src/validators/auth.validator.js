import { z } from 'zod';

// bcrypt ignores everything after the first 72 bytes of a password.
const MAX_PASSWORD_BYTES = 72;

const email = z
  .string('Email is required')
  .trim()
  .toLowerCase()
  .max(254, 'Email is too long')
  .pipe(z.email('Enter a valid email address'));

export const registerSchema = z.object({
  name: z
    .string('Name is required')
    .trim()
    .min(1, 'Name is required')
    .max(80, 'Name must be 80 characters or fewer'),
  email,
  password: z
    .string('Password is required')
    .min(8, 'Password must be at least 8 characters')
    .refine(
      (value) => Buffer.byteLength(value) <= MAX_PASSWORD_BYTES,
      'Password is too long',
    ),
});

export const loginSchema = z.object({
  email,
  password: z.string('Password is required').min(1, 'Password is required'),
});
