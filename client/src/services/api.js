/** A failed request. `fields` holds one message per invalid form field. */
export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

const UNREACHABLE = 'Cannot reach the server. Check your connection and try again.';

let onUnauthorized = () => {};

/** Registers what to do when the session is missing or has expired. */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, UNREACHABLE);
  }

  if (response.status === 204) {
    return null;
  }

  // A proxy can answer with something other than JSON when the API is down.
  const data = await response.json().catch(() => null);
  if (response.ok && data) {
    return data;
  }
  if (response.status === 401) {
    onUnauthorized();
  }
  throw new ApiError(response.status, data?.message ?? UNREACHABLE, data?.fields);
}
