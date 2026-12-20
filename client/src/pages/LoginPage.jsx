import { Link, useLocation } from 'react-router';
import AuthLayout from '../components/AuthLayout.jsx';
import FormField from '../components/FormField.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import { useAuth } from '../context/authContext.js';
import { useSubmit } from '../hooks/useSubmit.js';

export default function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const { handleSubmit, isSubmitting, message, fieldErrors } = useSubmit(login);

  return (
    <AuthLayout>
      <form className="form card" onSubmit={handleSubmit}>
        <div>
          <h1>Log in</h1>
          <p className="auth__hint">Welcome back. Pick up where you left off.</p>
        </div>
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
          as={PasswordInput}
          autoComplete="current-password"
          required
          error={fieldErrors.password}
        />
        <button type="submit" className="button" disabled={isSubmitting}>
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </button>
        <p className="auth__switch">
          New here?{' '}
          <Link to="/register" state={location.state}>
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
