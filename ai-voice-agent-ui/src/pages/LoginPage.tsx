import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import type { Location } from 'react-router-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

type LoginFormState = {
  email: string;
  password: string;
};

const initialState: LoginFormState = {
  email: '',
  password: '',
};

export function LoginPage() {
  const { login, isLoading, error, clearError, user } = useAuth();
  const [formState, setFormState] = useState<LoginFormState>(initialState);
  const [formError, setFormError] = useState<string | null>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = (location.state as { from?: Location })?.from?.pathname ?? '/dashboard';

  const handleChange = (event: FormEvent<HTMLInputElement>) => {
    const target = event.target as HTMLInputElement;
    setFormState((prev) => ({
      ...prev,
      [target.name]: target.value,
    }));
    if (error) clearError();
    if (formError) setFormError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formState.email || !formState.password) {
      setFormError('Please enter both email and password.');
      return;
    }

    try {
      await login({ email: formState.email, password: formState.password });
      navigate(redirectPath, { replace: true });
    } catch (err) {
      if (err instanceof Error) {
        setFormError(err.message);
      } else {
        setFormError('Unable to sign in. Please try again.');
      }
    }
  };

  useEffect(() => {
    if (user) {
      navigate(redirectPath, { replace: true });
    }
  }, [user, redirectPath, navigate]);

  return (
    <div className="page-auth">
      <div className="auth-card">
        <h1>Welcome back</h1>
        <p>Please sign in to manage your AI voice agent.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            name="email"
            placeholder="you@business.com"
            autoComplete="email"
            value={formState.email}
            onInput={handleChange}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            name="password"
            placeholder="••••••••"
            autoComplete="current-password"
            value={formState.password}
            onInput={handleChange}
            required
          />

          {(formError || error) && <p className="form-error">{formError ?? error}</p>}

          <button type="submit" disabled={isLoading}>
            {isLoading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="auth-footer">
          Need an account? <Link to="/signup">Create one</Link>
        </p>
      </div>
    </div>
  );
}
