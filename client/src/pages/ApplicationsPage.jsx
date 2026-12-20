import { useCallback } from 'react';
import { Link, useSearchParams } from 'react-router';
import ApplicationFilters from '../components/ApplicationFilters.jsx';
import ApplicationList from '../components/ApplicationList.jsx';
import DeleteDialog from '../components/DeleteDialog.jsx';
import FlipText from '../components/FlipText.jsx';
import LoadError from '../components/LoadError.jsx';
import Loading from '../components/Loading.jsx';
import { DEFAULT_SORT, SORT_LABELS } from '../constants/sortOptions.js';
import { STATUS_LABELS } from '../constants/statuses.js';
import { useDeleteApplication } from '../hooks/useDeleteApplication.js';
import { useLoad } from '../hooks/useLoad.js';
import { listApplications } from '../services/application.service.js';

/** Filters live in the address, so they survive a refresh and the back button. */
function useFilters() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status');
  const sort = params.get('sort');

  const filters = {
    search: params.get('search') ?? '',
    status: Object.hasOwn(STATUS_LABELS, status) ? status : '',
    sort: Object.hasOwn(SORT_LABELS, sort) ? sort : DEFAULT_SORT,
  };

  function setFilters(next) {
    const used = Object.entries(next).filter(
      ([name, value]) => value && !(name === 'sort' && value === DEFAULT_SORT),
    );
    setParams(used, { replace: true });
  }

  return [filters, setFilters];
}

export default function ApplicationsPage() {
  const [filters, setFilters] = useFilters();
  const { search, status, sort } = filters;
  const load = useCallback(
    () => listApplications({ search, status, sort }),
    [search, status, sort],
  );
  const { data: applications, error, reload } = useLoad(load);
  const { askToDelete, dialogProps } = useDeleteApplication(reload);
  const isFiltered = Boolean(search || status);

  return (
    <>
      <div className="page__heading">
        <h1>
          <FlipText text="Applications" />
        </h1>
        <Link to="/applications/new" className="button">
          Add application
        </Link>
      </div>
      <ApplicationFilters filters={filters} onChange={setFilters} />
      {error && <LoadError message={error.message} onRetry={reload} />}
      {!error && !applications && <Loading />}
      {applications?.length === 0 && !isFiltered && (
        <p className="notice">No applications yet. Add the first one you have sent.</p>
      )}
      {applications?.length === 0 && isFiltered && (
        <div className="notice">
          <p>No applications match these filters.</p>
          <button
            type="button"
            className="button button--secondary"
            onClick={() => setFilters({ sort })}
          >
            Clear filters
          </button>
        </div>
      )}
      {applications?.length > 0 && (
        <ApplicationList applications={applications} onDelete={askToDelete} />
      )}
      {dialogProps && <DeleteDialog {...dialogProps} />}
    </>
  );
}
