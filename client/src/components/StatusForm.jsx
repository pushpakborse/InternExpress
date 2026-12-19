import { STATUS_LABELS } from '../constants/statuses.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { changeStatus } from '../services/application.service.js';
import FormField from './FormField.jsx';

export default function StatusForm({ application, onChanged }) {
  const { handleSubmit, isSubmitting, message } = useSubmit(async ({ status }) => {
    await changeStatus(application.id, status);
    onChanged();
  });
  const otherStatuses = Object.entries(STATUS_LABELS).filter(
    ([status]) => status !== application.status,
  );

  return (
    <form className="filters" onSubmit={handleSubmit}>
      <FormField label="Move to" name="status" as="select" required error={message}>
        {otherStatuses.map(([status, label]) => (
          <option key={status} value={status}>
            {label}
          </option>
        ))}
      </FormField>
      <button type="submit" className="button" disabled={isSubmitting}>
        {isSubmitting ? 'Updating…' : 'Update status'}
      </button>
    </form>
  );
}
