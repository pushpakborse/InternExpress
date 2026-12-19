import { AppError } from '../utils/AppError.js';

/** Returns the validated data, or throws an error with one message per field. */
function parse(schema, data) {
  const result = schema.safeParse(data);
  if (result.success) {
    return result.data;
  }

  const fields = {};
  for (const issue of result.error.issues) {
    const field = issue.path.join('.') || 'body';
    fields[field] ??= issue.message;
  }
  throw new AppError(400, 'Please check the highlighted fields', fields);
}

export function validateBody(schema) {
  return (req, res, next) => {
    req.body = parse(schema, req.body ?? {});
    next();
  };
}

/** Express 5 makes req.query read-only, so the result goes in req.validatedQuery. */
export function validateQuery(schema) {
  return (req, res, next) => {
    req.validatedQuery = parse(schema, req.query);
    next();
  };
}
