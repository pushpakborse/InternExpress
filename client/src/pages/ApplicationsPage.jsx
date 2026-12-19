import { useState } from 'react';
import { Link } from 'react-router';
import LoadError from '../components/LoadError.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useLoad } from '../hooks/useLoad.js';
import { deleteApplication, listApplications } from '../services/application.service.js';
import { formatDate } from '../utils/date.js';

export default function ApplicationsPage() {
  const { data: applications, error, reload } = useLoad(listApplications);
  const [deleteError, setDeleteError] = useState(null);

  async function handleDelete({ id, company, role }) {
    if (!window.confirm(`Delete your ${role} application to ${company}? This cannot be undone.`)) {
      return;
    }
    setDeleteError(null);
    try {
      await deleteApplication(id);
    } catch (failure) {
      setDeleteError(failure.message);
    }
    // Also after a failure, as the application may already be gone.
    reload();
  }

  return (
    <>
      <div className="page__heading">
        <h1>Applications</h1>
        <Link to="/applications/new" className="button">
          Add application
        </Link>
      </div>
      {deleteError && (
        <p className="alert" role="alert">
          {deleteError}
        </p>
      )}
      {error && <LoadError message={error.message} onRetry={reload} />}
      {!error && !applications && <p className="notice">Loading…</p>}
      {applications?.length === 0 && (
        <p className="notice">No applications yet. Add the first one you have sent.</p>
      )}
      {applications?.length > 0 && (
        <ul className="applications card">
          {applications.map((application) => (
            <ApplicationRow
              key={application.id}
              application={application}
              onDelete={() => handleDelete(application)}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function ApplicationRow({ application, onDelete }) {
  const { id, company, role, status, location, appliedDate, followUpDate } = application;
  const name = `${role} at ${company}`;

  return (
    <li className="application">
      <div className="application__main">
        <h2>{company}</h2>
        <p>{location ? `${role}, ${location}` : role}</p>
      </div>
      <StatusBadge status={status} />
      <div className="application__dates">
        <p>Applied {formatDate(appliedDate)}</p>
        {followUpDate && <p>Follow up {formatDate(followUpDate)}</p>}
      </div>
      <div className="application__actions">
        <Link to={`/applications/${id}/edit`} aria-label={`Edit ${name}`}>
          Edit
        </Link>
        <button
          type="button"
          className="link-button"
          aria-label={`Delete ${name}`}
          onClick={onDelete}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
