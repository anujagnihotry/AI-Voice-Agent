import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

type SignupFormState = {
  fullName: string;
  email: string;
  password: string;
};

const initialState: SignupFormState = {
  fullName: '',
  email: '',
  password: '',
};

export function SignupPage() {
  const { signup, isLoading, error, clearError, user } = useAuth();
  const [formState, setFormState] = useState<SignupFormState>(initialState);
  const [formError, setFormError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleChange = (event: FormEvent<HTMLInputElement>) => {
    const target = event.target as HTMLInputElement;
    setFormState((prev) => ({
      ...prev,
      [target.name]: target.value,
    }));
    if (error) clearError();
    if (formError) setFormError(null);
  };

  const validateForm = () => {
    if (!formState.email || !formState.password) {
      return 'Email and password are required.';
    }
    if (formState.password.length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    return null;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationMessage = validateForm();
    if (validationMessage) {
      setFormError(validationMessage);
      return;
    }

    try {
      await signup({
        email: formState.email,
        password: formState.password,
        full_name: formState.fullName || undefined,
      });
      navigate('/agent-setup');
    } catch (err) {
      if (err instanceof Error) {
        setFormError(err.message);
      } else {
        setFormError('Unable to create account. Please try again.');
      }
    }
  };

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  return (
    <div className="page-auth">
      <div className="auth-card">
        <h1>Create your account</h1>
        <p>Start building your AI-powered voice assistant in minutes.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="fullName">Full name</label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            placeholder="Alex Morgan"
            autoComplete="name"
            value={formState.fullName}
            onInput={handleChange}
          />

          <label htmlFor="email">Work email</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="you@business.com"
            autoComplete="email"
            value={formState.email}
            onInput={handleChange}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Create a secure password"
            autoComplete="new-password"
            value={formState.password}
            onInput={handleChange}
            required
          />

          {(formError || error) && <p className="form-error">{formError ?? error}</p>}

          <button type="submit" disabled={isLoading}>
            {isLoading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
