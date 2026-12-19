import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router';
import ApplicationForm from '../components/ApplicationForm.jsx';
import LoadError from '../components/LoadError.jsx';
import { useLoad } from '../hooks/useLoad.js';
import { getApplication, updateApplication } from '../services/application.service.js';

export default function EditApplicationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const load = useCallback(() => getApplication(id), [id]);
  const { data: application, error, reload } = useLoad(load);

  async function handleSubmit(values) {
    await updateApplication(id, values);
    navigate('/applications');
  }

  return (
    <>
      <h1>Edit application</h1>
      {error && <LoadError message={error.message} onRetry={reload} />}
      {!error && !application && <p className="notice">Loading…</p>}
      {application && (
        <ApplicationForm
          key={application.id}
          application={application}
          submitLabel="Save changes"
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
}
