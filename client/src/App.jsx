import { useEffect, useState } from 'react';
import { fetchHealth } from './services/health.service.js';

const MESSAGES = {
  checking: 'Checking the server…',
  ok: 'Server and database are connected',
  error: 'Cannot reach the server or database',
};

export default function App() {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    fetchHealth()
      .then(() => setStatus('ok'))
      .catch(() => setStatus('error'));
  }, []);

  return (
    <main className="home">
      <h1>Internship Tracker</h1>
      <p>Keep every application, interview and follow-up in one place.</p>
      <p className={`status status--${status}`} role="status">
        {MESSAGES[status]}
      </p>
    </main>
  );
}
