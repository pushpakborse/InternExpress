import { formatDate } from '../utils/date.js';
import { isOverdue } from '../utils/followUp.js';

export default function FollowUpDate({ application }) {
  const date = formatDate(application.followUpDate);

  return isOverdue(application) ? (
    <span className="overdue">Overdue since {date}</span>
  ) : (
    <span>Follow up {date}</span>
  );
}
