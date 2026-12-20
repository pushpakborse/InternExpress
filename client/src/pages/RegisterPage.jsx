import { Link, useLocation } from 'react-router';
import AuthLayout from '../components/AuthLayout.jsx';
import FormField from '../components/FormField.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import { useAuth } from '../context/authContext.js';
import { useSubmit } from '../hooks/useSubmit.js';

export default function RegisterPage() {
  const { register } = useAuth();
  const location = useLocation();
  const { handleSubmit, isSubmitting, message, fieldErrors } = useSubmit(register);

  return (
    <AuthLayout>
      <form className="form card" onSubmit={handleSubmit}>
        <div>
          <h1>Create an account</h1>
          <p className="auth__hint">Free, and ready in less than a minute.</p>
        </div>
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
          as={PasswordInput}
          autoComplete="new-password"
          required
          minLength={8}
          error={fieldErrors.password}
        />
        <button type="submit" className="button" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
        <p className="auth__switch">
          Already have an account?{' '}
          <Link to="/login" state={location.state}>
            Log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
