'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const { user, login, isLoading } = useAuth();
  const router = useRouter();
  const [roleTab, setRoleTab] = useState<'TEACHER' | 'STUDENT'>('TEACHER');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(user.role === 'TEACHER' ? '/teacher/dashboard' : '/student/dashboard');
    }
  }, [user, isLoading, router]);

  if (!isLoading && user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-sm text-ink-muted">Redirecting to your workspace...</p>
      </div>
    );
  }

  const handleRoleTabChange = (tab: 'TEACHER' | 'STUDENT') => {
    setRoleTab(tab);
    setError(null);
    setFieldErrors({});
  };

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address (for example, name@school.edu).';
    }

    if (!password) {
      errors.password = 'Enter your password.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await login(email.trim(), password, roleTab);
    } catch (err: any) {
      setError(err.message || 'Sign-in failed. Check your email, password, and selected portal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 bg-paper">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
            Sign in to JoraIQ.AI
          </h1>
          <p className="text-sm text-ink-muted">
            Select your portal and enter your account credentials.
          </p>
        </div>

        <div className="bg-surface border border-rule rounded-xl p-6 sm:p-7 space-y-5">
          <div className="grid grid-cols-2 p-1 bg-paper border border-rule rounded-lg" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={roleTab === 'TEACHER'}
              onClick={() => handleRoleTabChange('TEACHER')}
              className={`py-2 rounded-md text-xs font-semibold transition-colors ${
                roleTab === 'TEACHER'
                  ? 'bg-cobalt text-white'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Teacher portal
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={roleTab === 'STUDENT'}
              onClick={() => handleRoleTabChange('STUDENT')}
              className={`py-2 rounded-md text-xs font-semibold transition-colors ${
                roleTab === 'STUDENT'
                  ? 'bg-sage text-white'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Student portal
            </button>
          </div>

          {error ? (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-ink mb-1.5">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="name@school.edu"
                className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-surface transition-colors ${
                  fieldErrors.email ? 'border-rose-400 bg-rose-50/40' : 'border-rule'
                }`}
              />
              {fieldErrors.email ? (
                <p className="text-xs text-rose-700 mt-1.5">{fieldErrors.email}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-ink mb-1.5">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                placeholder="Enter your password"
                className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-surface transition-colors ${
                  fieldErrors.password ? 'border-rose-400 bg-rose-50/40' : 'border-rule'
                }`}
              />
              {fieldErrors.password ? (
                <p className="text-xs text-rose-700 mt-1.5">{fieldErrors.password}</p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-2.5 rounded-lg text-sm font-semibold text-white transition-colors disabled:opacity-60 ${
                roleTab === 'TEACHER'
                  ? 'bg-cobalt hover:bg-cobalt-hover'
                  : 'bg-sage hover:bg-emerald-800'
              }`}
            >
              {isSubmitting
                ? 'Signing in...'
                : roleTab === 'TEACHER'
                  ? 'Sign in as teacher'
                  : 'Sign in as student'}
            </button>
          </form>

          <p className="pt-3 border-t border-rule text-xs text-ink-muted">
            New to JoraIQ.AI?{' '}
            <Link href="/register" className="font-semibold text-cobalt hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
