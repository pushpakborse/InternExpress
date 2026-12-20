import { STAGES, STATUS_LABELS } from '../constants/statuses.js';

/**
 * The metro line: one stop per stage, coloured up to `reached`.
 * `renderStop(stage, index)` returns what each stop shows and, optionally, a wrapper such as a link.
 */
export default function Journey({ reached, closed = false, label, renderStop }) {
  // A train runs along the line, and each stop it reaches lights up.
  const isMoving = !closed && reached > 0;

  return (
    <div
      className={`journey ${isMoving ? 'is-moving' : ''} ${closed ? 'is-closed' : ''}`}
      style={{ '--progress': reached / (STAGES.length - 1), '--reached': reached }}
    >
      <div className="journey__line" aria-hidden="true">
        <span className="journey__fill" />
        {isMoving && <span className="journey__train" />}
      </div>
      <ol className="journey__stops" aria-label={label}>
        {STAGES.map((stage, index) => {
          const { mark, caption, Wrapper = 'span', wrapperProps } = renderStop(stage, index);
          return (
            <li key={stage} style={{ '--i': index }}>
              <Wrapper
                className={`stop ${index <= reached ? 'is-reached' : ''}`}
                data-status={stage}
                {...wrapperProps}
              >
                <span className="stop__mark">{mark}</span>
                <span className="stop__label">{STATUS_LABELS[stage]}</span>
                {caption && <span className="stop__caption">{caption}</span>}
              </Wrapper>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
