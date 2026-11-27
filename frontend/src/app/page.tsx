import React from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { AuthRedirectGate } from '../components/AuthRedirectGate';
import { HomeSampleQuiz } from '../components/HomeSampleQuiz';

export default function HomePage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-between bg-paper">
      <AuthRedirectGate />

      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-16 space-y-16">
        {/* Asymmetric Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-6 pt-2">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-ink tracking-tight leading-[1.12] max-w-xl">
              Structured quizzes, server-side grading, and clear classroom analytics.
            </h1>

            <p className="text-base text-ink-muted leading-relaxed max-w-xl">
              Teachers author four-option assessments and assign them to student cohorts. Students complete distraction-free tests with one-attempt enforcement, instant breakdowns, and competition-ranked leaderboards.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/register"
                className="px-5 py-2.5 rounded-lg bg-cobalt hover:bg-cobalt-hover text-white text-sm font-semibold transition-colors"
              >
                Create account
              </Link>
              <Link
                href="/login"
                className="px-5 py-2.5 rounded-lg border border-rule bg-surface hover:bg-paper text-ink text-sm font-medium transition-colors"
              >
                Sign in
              </Link>
            </div>

            <dl className="grid grid-cols-3 gap-6 pt-6 border-t border-rule max-w-lg">
              <div>
                <dt className="text-xs text-ink-muted">Scoring</dt>
                <dd className="text-sm font-semibold text-ink mt-0.5">Server-side only</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Submissions</dt>
                <dd className="text-sm font-semibold text-ink mt-0.5">One per assignment</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Ranking</dt>
                <dd className="text-sm font-semibold text-ink mt-0.5 tabular-nums">1224 ties</dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5">
            <HomeSampleQuiz />
          </div>
        </section>

        {/* Teacher vs Student Ledger */}
        <section id="roles" className="scroll-mt-20 border-t border-rule pt-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="rounded-xl border border-rule bg-surface p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="pb-3 border-b border-rule flex items-baseline justify-between">
                  <h2 className="font-display text-2xl font-semibold text-ink">Teacher portal</h2>
                  <span className="text-xs font-medium text-cobalt">Educators</span>
                </div>
                <p className="text-sm text-ink-muted leading-relaxed">
                  Build multi-question assessments, assign them to specific students, and pinpoint which questions need review.
                </p>
                <ul className="space-y-2.5 text-sm text-ink">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cobalt shrink-0 mt-0.5" />
                    <span>Author 4-option multiple choice questions with designated answer keys</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cobalt shrink-0 mt-0.5" />
                    <span>Assign quizzes individually or across your student roster</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cobalt shrink-0 mt-0.5" />
                    <span>Track cohort accuracy, completion status, and question difficulty</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-rule flex items-center gap-3">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-lg bg-cobalt hover:bg-cobalt-hover text-white text-xs font-semibold transition-colors"
                >
                  Sign in as teacher
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-lg border border-rule hover:bg-paper text-ink text-xs font-medium transition-colors"
                >
                  Register
                </Link>
              </div>
            </div>

            <div className="rounded-xl border border-rule bg-surface p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="pb-3 border-b border-rule flex items-baseline justify-between">
                  <h2 className="font-display text-2xl font-semibold text-ink">Student portal</h2>
                  <span className="text-xs font-medium text-sage">Learners</span>
                </div>
                <p className="text-sm text-ink-muted leading-relaxed">
                  View pending assignments, complete focused quizzes in a single attempt, and review question-by-question answers.
                </p>
                <ul className="space-y-2.5 text-sm text-ink">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-sage shrink-0 mt-0.5" />
                    <span>Single-column distraction-free quiz interface</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-sage shrink-0 mt-0.5" />
                    <span>Instant verified score and full answer breakdown after submission</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-sage shrink-0 mt-0.5" />
                    <span>Standard competition ranking where tied accuracy shares rank</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-rule flex items-center gap-3">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-lg bg-sage hover:bg-emerald-800 text-white text-xs font-semibold transition-colors"
                >
                  Sign in as student
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-lg border border-rule hover:bg-paper text-ink text-xs font-medium transition-colors"
                >
                  Register
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>

      <footer className="border-t border-rule bg-surface py-6 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-ink-muted">
          <span className="font-medium text-ink">
            JoraIQ.AI · Classroom Assessment & Analytics
          </span>
          <div className="flex items-center gap-6">
            <Link href="/login" className="hover:text-ink transition-colors">
              Sign in
            </Link>
            <Link href="/register" className="hover:text-ink transition-colors">
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
