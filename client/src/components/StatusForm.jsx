import { STATUS_LABELS } from '../constants/statuses.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { changeStatus } from '../services/application.service.js';

/** Calls `onChanged` with the new status once it is saved. */
export default function StatusForm({ application, onChanged }) {
  const { handleSubmit, isSubmitting, message } = useSubmit(async ({ status }) => {
    await changeStatus(application.id, status);
    onChanged(status);
  });
  const otherStatuses = Object.entries(STATUS_LABELS).filter(
    ([status]) => status !== application.status,
  );

  return (
    <form className="status-form" onSubmit={handleSubmit}>
      <fieldset>
        <legend>Move to</legend>
        <div className="choices">
          {otherStatuses.map(([status, label]) => (
            <label key={status} className="choice" data-status={status}>
              <input type="radio" name="status" value={status} required />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {message && (
        <p className="alert" role="alert">
          {message}
        </p>
      )}
      <button type="submit" className="button" disabled={isSubmitting}>
        {isSubmitting ? 'Updating…' : 'Update status'}
      </button>
    </form>
  );
}
