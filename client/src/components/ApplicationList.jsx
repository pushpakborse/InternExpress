import { useRef } from 'react';
import { Link } from 'react-router';
import { useFlip } from '../hooks/useFlip.js';
import { formatDate } from '../utils/date.js';
import FollowUpDate from './FollowUpDate.jsx';
import MiniTrack from './MiniTrack.jsx';
import StatusBadge from './StatusBadge.jsx';

/**
 * Rows slide to their new place when the order changes.
 * Edit and delete links are only shown when `onDelete` is given.
 */
export default function ApplicationList({ applications, onDelete }) {
  const listRef = useRef(null);
  useFlip(listRef);

  return (
    <ul ref={listRef} className="applications">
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
    <li className="application" data-status={status} data-flip={id} data-enter>
      <div className="application__main">
        <h3>
          <Link to={`/applications/${id}`}>{company}</Link>
        </h3>
        <p>{location ? `${role}, ${location}` : role}</p>
      </div>
      <div className="application__status">
        <StatusBadge status={status} />
        <MiniTrack application={application} />
      </div>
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
