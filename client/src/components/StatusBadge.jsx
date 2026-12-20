import { STATUS_LABELS } from '../constants/statuses.js';

export default function StatusBadge({ status }) {
  return (
    <span className="badge" data-status={status}>
      {STATUS_LABELS[status]}
    </span>
  );
}
