import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <main className="page">
      <h1>Page not found</h1>
      <p>
        <Link to="/dashboard">Go to your dashboard</Link>
      </p>
    </main>
  );
}
