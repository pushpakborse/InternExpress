import { Link } from 'react-router';
import { STATUS_LABELS } from '../constants/statuses.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { today } from '../utils/date.js';
import FormField from './FormField.jsx';

/** Used for both adding and editing. Pass `application` when editing. */
export default function ApplicationForm({ application, submitLabel, cancelTo, onSubmit }) {
  const { handleSubmit, isSubmitting, message, fieldErrors } = useSubmit(onSubmit);

  return (
    <form className="form card" onSubmit={handleSubmit}>
      {message && (
        <p className="alert" role="alert">
          {message}
        </p>
      )}
      <div className="form__grid">
        <FormField
          label="Company"
          name="company"
          required
          maxLength={100}
          defaultValue={application?.company}
          error={fieldErrors.company}
        />
        <FormField
          label="Role"
          name="role"
          required
          maxLength={100}
          defaultValue={application?.role}
          error={fieldErrors.role}
        />
        <FormField
          label="Applied on"
          name="appliedDate"
          type="date"
          required
          defaultValue={application?.appliedDate ?? today()}
          error={fieldErrors.appliedDate}
        />
        <FormField
          label="Follow up on"
          name="followUpDate"
          type="date"
          defaultValue={application?.followUpDate ?? ''}
          error={fieldErrors.followUpDate}
        />
        {/* Later status changes go through their own API so that history is kept. */}
        {!application && (
          <FormField
            label="Status"
            name="status"
            as="select"
            required
            defaultValue="applied"
            error={fieldErrors.status}
          >
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </FormField>
        )}
        <FormField
          label="Location"
          name="location"
          maxLength={100}
          defaultValue={application?.location}
          error={fieldErrors.location}
        />
      </div>
      <FormField
        label="Job link"
        name="jobUrl"
        type="url"
        maxLength={2000}
        placeholder="https://"
        defaultValue={application?.jobUrl}
        error={fieldErrors.jobUrl}
      />
      <FormField
        label="Notes"
        name="notes"
        as="textarea"
        rows={4}
        maxLength={2000}
        defaultValue={application?.notes}
        error={fieldErrors.notes}
      />
      <div className="form__actions">
        <button type="submit" className="button" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : submitLabel}
        </button>
        <Link to={cancelTo} className="button button--secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}
