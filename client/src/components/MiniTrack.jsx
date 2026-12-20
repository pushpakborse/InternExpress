import { STAGES } from '../constants/statuses.js';
import { reachedStage } from '../utils/journey.js';

/** A small progress line for list rows. The status badge beside it says the same in words. */
export default function MiniTrack({ application }) {
  const reached = reachedStage(application);

  return (
    <span
      className="mini-track"
      data-status={application.status}
      style={{ '--progress': reached / (STAGES.length - 1) }}
      aria-hidden="true"
    >
      <span className="mini-track__fill" />
      {STAGES.map((stage, index) => (
        <span key={stage} className={`mini-track__stop ${index <= reached ? 'is-reached' : ''}`} />
      ))}
    </span>
  );
}
