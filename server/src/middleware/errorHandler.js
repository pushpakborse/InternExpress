import { AppError } from '../utils/AppError.js';

export function notFound(req, res, next) {
  next(new AppError(404, `No route for ${req.method} ${req.originalUrl}`));
}

function toResponse(error) {
  if (error instanceof AppError) {
    return { status: error.status, message: error.message, fields: error.fields };
  }
  if (error.type === 'entity.parse.failed') {
    return { status: 400, message: 'Request body is not valid JSON' };
  }
  // Other request errors raised by Express itself, such as a body that is too large.
  if (error.expose && error.status >= 400 && error.status < 500) {
    return { status: error.status, message: error.message };
  }
  return { status: 500, message: 'Something went wrong. Please try again.' };
}

// Express recognises error handlers by their four parameters.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const { status, message, fields } = toResponse(error);
  if (status === 500) {
    console.error(error);
  }
  return res.status(status).json({ message, fields });
}
