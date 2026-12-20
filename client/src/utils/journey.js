import { STAGES } from '../constants/statuses.js';

/** Position of the furthest stop reached. A rejected application keeps the stop it got to. */
export function reachedStage({ status, statusHistory }) {
  if (status !== 'rejected') {
    return STAGES.indexOf(status);
  }
  return Math.max(0, ...statusHistory.map((change) => STAGES.indexOf(change.status)));
}

/** When the application last moved to the given status, if it ever did. */
export function lastChangeTo(status, { statusHistory }) {
  return statusHistory.findLast((change) => change.status === status)?.changedAt;
}
