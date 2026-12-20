import { useNavigate } from 'react-router';
import ApplicationForm from '../components/ApplicationForm.jsx';
import FlipText from '../components/FlipText.jsx';
import { createApplication } from '../services/application.service.js';

export default function NewApplicationPage() {
  const navigate = useNavigate();

  async function handleSubmit(values) {
    await createApplication(values);
    navigate('/applications');
  }

  return (
    <>
      <h1>
        <FlipText text="Add application" />
      </h1>
      <ApplicationForm
        submitLabel="Add application"
        cancelTo="/applications"
        onSubmit={handleSubmit}
      />
    </>
  );
}
