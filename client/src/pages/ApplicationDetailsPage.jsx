import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import Confetti from '../components/Confetti.jsx';
import DeleteDialog from '../components/DeleteDialog.jsx';
import FollowUpDate from '../components/FollowUpDate.jsx';
import Journey from '../components/Journey.jsx';
import LoadError from '../components/LoadError.jsx';
import Loading from '../components/Loading.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import StatusForm from '../components/StatusForm.jsx';
import { useDeleteApplication } from '../hooks/useDeleteApplication.js';
import { useLoad } from '../hooks/useLoad.js';
import { getApplication } from '../services/application.service.js';
import { formatDate, formatDateTime, formatShortDate } from '../utils/date.js';
import { lastChangeTo, reachedStage } from '../utils/journey.js';

export default function ApplicationDetailsPage() {
  const { id } = useParams();
  const load = useCallback(() => getApplication(id), [id]);
  const { data: application, error, reload } = useLoad(load);

  if (error) {
    return <LoadError message={error.message} onRetry={reload} />;
  }
  if (!application) {
    return <Loading />;
  }
  return <Details application={application} onChanged={reload} />;
}

function Details({ application, onChanged }) {
  const { id, company, role, status, location, appliedDate, followUpDate, jobUrl, notes } =
    application;
  const navigate = useNavigate();
  const [offers, setOffers] = useState(0);
  const { askToDelete, dialogProps } = useDeleteApplication(() => navigate('/applications'));
  const newestFirst = application.statusHistory.toReversed();

  function handleStatusChanged(newStatus) {
    if (newStatus === 'offer') {
      setOffers((count) => count + 1);
    }
    onChanged();
  }

  return (
    <>
      <section className="panel" aria-label="Progress">
        {offers > 0 && <Confetti key={offers} />}
        <div className="panel__top">
          <div>
            <h1>
              {role} at {company}
            </h1>
            <StatusBadge status={status} />
          </div>
          <div className="panel__actions">
            <Link to={`/applications/${id}/edit`}>Edit</Link>
            <button type="button" className="link-button" onClick={() => askToDelete(application)}>
              Delete
            </button>
          </div>
        </div>
        <ApplicationJourney application={application} />
      </section>
      <div className="details-layout">
        <section className="card details" aria-label="Details">
          <dl>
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
        </section>
        <section className="card details">
          <h2>Status history</h2>
          {/* The new key clears the chosen option after each change. */}
          <StatusForm key={status} application={application} onChanged={handleStatusChanged} />
          <ol className="history">
            {newestFirst.map((change) => (
              <li key={change.changedAt} data-status={change.status}>
                <StatusBadge status={change.status} />
                <time dateTime={change.changedAt}>{formatDateTime(change.changedAt)}</time>
              </li>
            ))}
          </ol>
        </section>
      </div>
      {dialogProps && <DeleteDialog {...dialogProps} />}
    </>
  );
}

function ApplicationJourney({ application }) {
  const reached = reachedStage(application);

  return (
    <Journey
      reached={reached}
      closed={application.status === 'rejected'}
      label="Stages"
      renderStop={(stage, index) => {
        // A stage that was skipped has no date, so it gets no tick either.
        const changedAt = index <= reached && lastChangeTo(stage, application);
        return {
          mark: changedAt && <CheckIcon />,
          caption: changedAt && formatShortDate(changedAt),
        };
      }}
    />
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" role="img" aria-label="Reached">
      <path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" className="check" />
    </svg>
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
