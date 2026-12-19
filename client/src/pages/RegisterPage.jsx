import { Link, useLocation } from 'react-router';
import FormField from '../components/FormField.jsx';
import { useAuth } from '../context/authContext.js';
import { useSubmit } from '../hooks/useSubmit.js';

export default function RegisterPage() {
  const { register } = useAuth();
  const location = useLocation();
  const { handleSubmit, isSubmitting, message, fieldErrors } = useSubmit(register);

  return (
    <main className="auth">
      <p className="auth__brand">Internship Tracker</p>
      <form className="form card" onSubmit={handleSubmit}>
        <h1>Create an account</h1>
        {message && (
          <p className="alert" role="alert">
            {message}
          </p>
        )}
        <FormField
          label="Name"
          name="name"
          autoComplete="name"
          required
          maxLength={80}
          error={fieldErrors.name}
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          error={fieldErrors.email}
        />
        <FormField
          label="Password (at least 8 characters)"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          error={fieldErrors.password}
        />
        <button type="submit" className="button" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p>
        Already have an account?{' '}
        <Link to="/login" state={location.state}>
          Log in
        </Link>
      </p>
    </main>
  );
}
