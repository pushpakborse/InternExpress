import { today } from './date.js';

const CLOSED_STATUSES = ['offer', 'rejected'];

/** A closed application no longer needs following up, whatever its date says. */
export function needsFollowUp({ status, followUpDate }) {
  return Boolean(followUpDate) && !CLOSED_STATUSES.includes(status);
}

/** A follow-up planned for today is due, but not yet overdue. */
export function isOverdue(application) {
  return needsFollowUp(application) && application.followUpDate < today();
}
