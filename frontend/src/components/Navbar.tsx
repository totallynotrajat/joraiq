'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { BookOpen, PlusCircle, LogOut, Layers, Menu, X } from 'lucide-react';

export function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isTeacher = user?.role === 'TEACHER';
  const isAuthPage = pathname === '/login' || pathname === '/register';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-rule bg-surface/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link
            href={user ? (isTeacher ? '/teacher/dashboard' : '/student/dashboard') : '/'}
            className="flex items-center gap-2.5"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="w-8 h-8 rounded-lg bg-cobalt text-white font-display text-lg font-semibold flex items-center justify-center">
              J
            </span>
            <span className="font-display text-xl font-semibold text-ink tracking-tight">
              JoraIQ<span className="text-cobalt">.AI</span>
            </span>
          </Link>

          {user ? (
            <nav className="hidden md:flex items-center gap-1" aria-label="Workspace navigation">
              {isTeacher ? (
                <>
                  <Link
                    href="/teacher/dashboard"
                    className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                      pathname === '/teacher/dashboard'
                        ? 'bg-cobalt-soft text-cobalt font-semibold'
                        : 'text-ink-muted hover:text-ink hover:bg-paper'
                    }`}
                  >
                    <Layers className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Link>
                  <Link
                    href="/teacher/quizzes/create"
                    className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                      pathname === '/teacher/quizzes/create'
                        ? 'bg-cobalt-soft text-cobalt font-semibold'
                        : 'text-ink-muted hover:text-ink hover:bg-paper'
                    }`}
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Create quiz</span>
                  </Link>
                </>
              ) : (
                <Link
                  href="/student/dashboard"
                  className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                    pathname === '/student/dashboard'
                      ? 'bg-sage-soft text-sage font-semibold'
                      : 'text-ink-muted hover:text-ink hover:bg-paper'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>My quizzes</span>
                </Link>
              )}
            </nav>
          ) : !isAuthPage ? (
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-ink-muted" aria-label="Primary">
              <a href="#sample" className="hover:text-ink transition-colors">
                Sample assessment
              </a>
              <a href="#roles" className="hover:text-ink transition-colors">
                Teacher & student portals
              </a>
            </nav>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-rule">
                <div className="w-8 h-8 rounded-full bg-paper border border-rule flex items-center justify-center text-xs font-semibold text-ink">
                  {user.name ? user.name[0].toUpperCase() : 'U'}
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold text-ink leading-tight">{user.name}</p>
                  <p className="text-xs text-ink-muted leading-tight">
                    {isTeacher ? 'Teacher' : 'Student'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-ink-muted hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          ) : isAuthPage ? (
            <Link
              href="/"
              className="text-xs font-medium text-ink-muted hover:text-ink px-3 py-1.5 rounded-lg border border-rule hover:bg-paper transition-colors"
            >
              Back to home
            </Link>
          ) : (
            <div className="hidden sm:flex items-center gap-2.5">
              <Link
                href="/login"
                className="text-sm font-medium text-ink-muted hover:text-ink px-3 py-1.5 rounded-lg transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="text-sm font-semibold text-white bg-cobalt hover:bg-cobalt-hover px-4 py-2 rounded-lg transition-colors"
              >
                Create account
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-paper transition-colors"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen ? (
        <div className="md:hidden border-t border-rule bg-surface px-4 py-4 space-y-2">
          {user ? (
            <>
              <div className="p-3 bg-paper rounded-lg border border-rule flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-full bg-cobalt text-white flex items-center justify-center font-semibold text-xs">
                  {user.name ? user.name[0].toUpperCase() : 'U'}
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink">{user.name}</p>
                  <p className="text-xs text-ink-muted">
                    {isTeacher ? 'Teacher' : 'Student'} · {user.email}
                  </p>
                </div>
              </div>
              {isTeacher ? (
                <>
                  <Link
                    href="/teacher/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 p-2.5 rounded-lg text-sm font-medium text-ink hover:bg-paper"
                  >
                    <Layers className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Link>
                  <Link
                    href="/teacher/quizzes/create"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 p-2.5 rounded-lg text-sm font-medium text-ink hover:bg-paper"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Create quiz</span>
                  </Link>
                </>
              ) : (
                <Link
                  href="/student/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-2.5 rounded-lg text-sm font-medium text-ink hover:bg-paper"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>My quizzes</span>
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full flex items-center gap-2 p-2.5 rounded-lg text-sm font-medium text-rose-700 hover:bg-rose-50 text-left"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign out</span>
              </button>
            </>
          ) : (
            <div className="space-y-2">
              {!isAuthPage ? (
                <div className="flex flex-col gap-1 pb-2 border-b border-rule text-sm font-medium text-ink-muted">
                  <a
                    href="#sample"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 hover:bg-paper rounded-lg"
                  >
                    Sample assessment
                  </a>
                  <a
                    href="#roles"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 hover:bg-paper rounded-lg"
                  >
                    Teacher & student portals
                  </a>
                </div>
              ) : null}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-center text-sm font-medium rounded-lg border border-rule text-ink hover:bg-paper"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-center text-sm font-semibold rounded-lg bg-cobalt text-white hover:bg-cobalt-hover"
                >
                  Create account
                </Link>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </header>
  );
}
