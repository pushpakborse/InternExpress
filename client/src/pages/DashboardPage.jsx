import { Link } from 'react-router';
import ApplicationList from '../components/ApplicationList.jsx';
import CountUp from '../components/CountUp.jsx';
import FlipText from '../components/FlipText.jsx';
import Journey from '../components/Journey.jsx';
import LoadError from '../components/LoadError.jsx';
import Loading from '../components/Loading.jsx';
import RouteMap from '../components/RouteMap.jsx';
import { STAGES } from '../constants/statuses.js';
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
        <h1>
          <FlipText text="Dashboard" />
        </h1>
        <Link to="/applications/new" className="button">
          Add application
        </Link>
      </div>
      {error && <LoadError message={error.message} onRetry={reload} />}
      {!error && !data && <Loading />}
      {data && (
        <>
          <SummaryPanel summary={data.summary} />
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

function SummaryPanel({ summary: { total, byStatus } }) {
  return (
    <section className="panel" aria-label="Applications by status">
      <div className="panel__map">
        <RouteMap />
      </div>
      <div className="panel__top">
        <Link to="/applications" className="panel__total">
          <span className="panel__number">
            <CountUp value={total} />
          </span>
          {total === 1 ? 'application' : 'applications'}
        </Link>
        <Link to="/applications?status=rejected" className="panel__aside">
          <CountUp value={byStatus.rejected} /> rejected
        </Link>
      </div>
      <Journey
        reached={STAGES.length - 1}
        label="Stages"
        renderStop={(stage) => ({
          mark: <CountUp value={byStatus[stage]} />,
          Wrapper: Link,
          wrapperProps: { to: `/applications?status=${stage}` },
        })}
      />
    </section>
  );
}
