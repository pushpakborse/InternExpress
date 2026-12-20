import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router';
import ApplicationForm from '../components/ApplicationForm.jsx';
import FlipText from '../components/FlipText.jsx';
import LoadError from '../components/LoadError.jsx';
import Loading from '../components/Loading.jsx';
import { useLoad } from '../hooks/useLoad.js';
import { getApplication, updateApplication } from '../services/application.service.js';

export default function EditApplicationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const detailsPath = `/applications/${id}`;
  const load = useCallback(() => getApplication(id), [id]);
  const { data: application, error, reload } = useLoad(load);

  async function handleSubmit(values) {
    await updateApplication(id, values);
    navigate(detailsPath);
  }

  return (
    <>
      <h1>
        <FlipText text="Edit application" />
      </h1>
      {error && <LoadError message={error.message} onRetry={reload} />}
      {!error && !application && <Loading />}
      {application && (
        <ApplicationForm
          key={application.id}
          application={application}
          submitLabel="Save changes"
          cancelTo={detailsPath}
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
}
