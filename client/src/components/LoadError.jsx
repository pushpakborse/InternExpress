export default function LoadError({ message, onRetry }) {
  return (
    <div className="notice" role="alert">
      <p>{message}</p>
      <button type="button" className="button button--secondary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
