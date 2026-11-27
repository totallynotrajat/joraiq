'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types';
import { AlertCircle } from 'lucide-react';

export default function RegisterPage() {
  const { user, register, isLoading } = useAuth();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('STUDENT');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});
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

  const validate = () => {
    const errors: { name?: string; email?: string; password?: string } = {};

    if (!name.trim()) {
      errors.name = 'Enter your full name.';
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address (for example, name@school.edu).';
    }

    if (!password) {
      errors.password = 'Enter a password.';
    } else if (password.length < 6) {
      errors.password = 'Use at least 6 characters for your password.';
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
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });
    } catch (err: any) {
      setError(err.message || 'Account creation failed. Try again or sign in instead.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 bg-paper">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
            Create your account
          </h1>
          <p className="text-sm text-ink-muted">
            Choose whether you are joining as a teacher or a student.
          </p>
        </div>

        <div className="bg-surface border border-rule rounded-xl p-6 sm:p-7 space-y-5">
          {error ? (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <span className="block text-xs font-semibold text-ink mb-1.5">Account role</span>
              <div className="grid grid-cols-2 p-1 bg-paper border border-rule rounded-lg">
                <button
                  type="button"
                  onClick={() => setRole('STUDENT')}
                  className={`py-2 rounded-md text-xs font-semibold transition-colors ${
                    role === 'STUDENT' ? 'bg-sage text-white' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => setRole('TEACHER')}
                  className={`py-2 rounded-md text-xs font-semibold transition-colors ${
                    role === 'TEACHER' ? 'bg-cobalt text-white' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  Teacher
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-ink mb-1.5">
                Full name
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Ada Lovelace"
                className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-surface transition-colors ${
                  fieldErrors.name ? 'border-rose-400 bg-rose-50/40' : 'border-rule'
                }`}
              />
              {fieldErrors.name ? (
                <p className="text-xs text-rose-700 mt-1.5">{fieldErrors.name}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-ink mb-1.5">
                Email address
              </label>
              <input
                id="reg-email"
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
              <label htmlFor="reg-password" className="block text-xs font-semibold text-ink mb-1.5">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                placeholder="At least 6 characters"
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
                role === 'TEACHER'
                  ? 'bg-cobalt hover:bg-cobalt-hover'
                  : 'bg-sage hover:bg-emerald-800'
              }`}
            >
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="pt-3 border-t border-rule text-xs text-ink-muted">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-cobalt hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
