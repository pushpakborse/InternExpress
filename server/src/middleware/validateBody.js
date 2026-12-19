import { AppError } from '../utils/AppError.js';

/** Replaces req.body with the validated data, or fails with one message per field. */
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (result.success) {
      req.body = result.data;
      return next();
    }

    const fields = {};
    for (const issue of result.error.issues) {
      const field = issue.path.join('.') || 'body';
      fields[field] ??= issue.message;
    }
    return next(new AppError(400, 'Please check the highlighted fields', fields));
  };
}
