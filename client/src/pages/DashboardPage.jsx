import { Link } from 'react-router';
import ApplicationList from '../components/ApplicationList.jsx';
import LoadError from '../components/LoadError.jsx';
import { STATUS_LABELS } from '../constants/statuses.js';
import { useLoad } from '../hooks/useLoad.js';
import { getSummary, listApplications } from '../services/application.service.js';
import { daysFromToday } from '../utils/date.js';
import { needsFollowUp } from '../utils/followUp.js';

const FOLLOW_UP_WINDOW_DAYS = 7;

async function loadDashboard() {
  const [summary, applications] = await Promise.all([
    getSummary(),
    listApplications({ sort: 'followUp' }),
  ]);
  const lastDay = daysFromToday(FOLLOW_UP_WINDOW_DAYS);
  const followUps = applications.filter(
    (application) => needsFollowUp(application) && application.followUpDate <= lastDay,
  );
  return { summary, followUps };
}

export default function DashboardPage() {
  const { data, error, reload } = useLoad(loadDashboard);

  return (
    <>
      <div className="page__heading">
        <h1>Dashboard</h1>
        <Link to="/applications/new" className="button">
          Add application
        </Link>
      </div>
      {error && <LoadError message={error.message} onRetry={reload} />}
      {!error && !data && <p className="notice">Loading…</p>}
      {data && (
        <>
          <ul className="tiles" aria-label="Applications by status">
            <Tile label="Total" value={data.summary.total} to="/applications" />
            {Object.entries(STATUS_LABELS).map(([status, label]) => (
              <Tile
                key={status}
                label={label}
                value={data.summary.byStatus[status]}
                to={`/applications?status=${status}`}
              />
            ))}
          </ul>
          <section className="section">
            <h2>Follow-ups: overdue and next {FOLLOW_UP_WINDOW_DAYS} days</h2>
            {data.followUps.length > 0 ? (
              <ApplicationList applications={data.followUps} />
            ) : (
              <p className="notice">Nothing to follow up this week.</p>
            )}
          </section>
        </>
      )}
    </>
  );
}

function Tile({ label, value, to }) {
  return (
    <li>
      <Link to={to} className="tile card">
        <span>{label}</span>
        <span className="tile__value">{value}</span>
      </Link>
    </li>
  );
}
