import { useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import FollowUpDate from '../components/FollowUpDate.jsx';
import LoadError from '../components/LoadError.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import StatusForm from '../components/StatusForm.jsx';
import { useDeleteApplication } from '../hooks/useDeleteApplication.js';
import { useLoad } from '../hooks/useLoad.js';
import { getApplication } from '../services/application.service.js';
import { formatDate, formatDateTime } from '../utils/date.js';

export default function ApplicationDetailsPage() {
  const { id } = useParams();
  const load = useCallback(() => getApplication(id), [id]);
  const { data: application, error, reload } = useLoad(load);

  if (error) {
    return <LoadError message={error.message} onRetry={reload} />;
  }
  if (!application) {
    return <p className="notice">Loading…</p>;
  }
  return <Details application={application} onChanged={reload} />;
}

function Details({ application, onChanged }) {
  const { id, company, role, status, location, appliedDate, followUpDate, jobUrl, notes } =
    application;
  const navigate = useNavigate();
  const { confirmAndDelete, deleteError } = useDeleteApplication(() => navigate('/applications'));
  const newestFirst = application.statusHistory.toReversed();

  return (
    <>
      <div className="page__heading">
        <h1>
          {role} at {company}
        </h1>
        <div className="application__actions">
          <Link to={`/applications/${id}/edit`}>Edit</Link>
          <button
            type="button"
            className="link-button"
            onClick={() => confirmAndDelete(application)}
          >
            Delete
          </button>
        </div>
      </div>
      {deleteError && (
        <p className="alert" role="alert">
          {deleteError}
        </p>
      )}
      <div className="details card">
        <dl>
          <Detail label="Status">
            <StatusBadge status={status} />
          </Detail>
          <Detail label="Applied on">{formatDate(appliedDate)}</Detail>
          <Detail label="Follow-up">
            {followUpDate ? <FollowUpDate application={application} /> : 'Not set'}
          </Detail>
          <Detail label="Location">{location || 'Not set'}</Detail>
          {jobUrl && (
            <Detail label="Job link" wide>
              <a href={jobUrl} target="_blank" rel="noreferrer">
                {jobUrl}
              </a>
            </Detail>
          )}
          {notes && (
            <Detail label="Notes" wide>
              <span className="details__notes">{notes}</span>
            </Detail>
          )}
        </dl>
      </div>
      <section className="section">
        <h2>Status history</h2>
        <div className="details card">
          <StatusForm application={application} onChanged={onChanged} />
          <ol className="history">
            {newestFirst.map((change) => (
              <li key={change.changedAt}>
                <StatusBadge status={change.status} />
                <time dateTime={change.changedAt}>{formatDateTime(change.changedAt)}</time>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

function Detail({ label, wide = false, children }) {
  return (
    <div className={wide ? 'details__wide' : undefined}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
