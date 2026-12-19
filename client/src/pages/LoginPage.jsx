import { Link, useLocation } from 'react-router';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../context/authContext.js';
import { useSubmit } from '../hooks/useSubmit.js';

export default function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const { handleSubmit, isSubmitting, message, fieldErrors } = useSubmit(login);

  return (
    <main className="auth">
      <p className="auth__brand">Internship Tracker</p>
      <form className="form card" onSubmit={handleSubmit}>
        <h1>Log in</h1>
        {message && (
          <p className="alert" role="alert">
            {message}
          </p>
        )}
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          error={fieldErrors.email}
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          error={fieldErrors.password}
        />
        <button type="submit" className="button" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p>
        New here?{' '}
        <Link to="/register" state={location.state}>
          Create an account
        </Link>
      </p>
    </main>
  );
}
