import { Link } from 'react-router';
import { formatDate } from '../utils/date.js';
import FollowUpDate from './FollowUpDate.jsx';
import StatusBadge from './StatusBadge.jsx';

/** Edit and delete links are only shown when `onDelete` is given. */
export default function ApplicationList({ applications, onDelete }) {
  return (
    <ul className="applications card">
      {applications.map((application) => (
        <ApplicationRow key={application.id} application={application} onDelete={onDelete} />
      ))}
    </ul>
  );
}

function ApplicationRow({ application, onDelete }) {
  const { id, company, role, status, location, appliedDate, followUpDate } = application;
  const name = `${role} at ${company}`;

  return (
    <li className="application">
      <div className="application__main">
        <h3>
          <Link to={`/applications/${id}`}>{company}</Link>
        </h3>
        <p>{location ? `${role}, ${location}` : role}</p>
      </div>
      <StatusBadge status={status} />
      <div className="application__dates">
        <p>Applied {formatDate(appliedDate)}</p>
        {followUpDate && (
          <p>
            <FollowUpDate application={application} />
          </p>
        )}
      </div>
      {onDelete && (
        <div className="application__actions">
          <Link to={`/applications/${id}/edit`} aria-label={`Edit ${name}`}>
            Edit
          </Link>
          <button
            type="button"
            className="link-button"
            aria-label={`Delete ${name}`}
            onClick={() => onDelete(application)}
          >
            Delete
          </button>
        </div>
      )}
    </li>
  );
}
