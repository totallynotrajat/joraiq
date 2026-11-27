'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../../../../lib/api';
import { QuizAnalytics } from '../../../../../types';
import { Badge } from '../../../../../components/Badge';
import { ProgressBar } from '../../../../../components/ProgressBar';
import { formatDate } from '../../../../../lib/utils';
import { ArrowLeft, Users, Trophy } from 'lucide-react';

export default function QuizAnalyticsPage() {
  const params = useParams();
  const quizId = params.id as string;

  const [analytics, setAnalytics] = useState<QuizAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadAnalytics() {
      setIsLoading(true);
      try {
        const data = await api.get<QuizAnalytics>(`/quizzes/${quizId}/analytics`);
        setAnalytics(data);
      } catch (err: any) {
        setError(err.message || 'Could not load quiz analytics.');
      } finally {
        setIsLoading(false);
      }
    }

    if (quizId) {
      loadAnalytics();
    }
  }, [quizId]);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="text-sm text-ink-muted">Loading analytics...</p>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-4">
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          {error || 'Analytics unavailable.'}
        </div>
        <Link
          href="/teacher/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-rule bg-surface text-sm font-medium text-ink"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to dashboard</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-rule">
        <div className="flex items-start gap-3">
          <Link
            href="/teacher/dashboard"
            aria-label="Back to dashboard"
            className="mt-1 p-2 rounded-lg border border-rule bg-surface hover:bg-paper text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <p className="text-xs font-medium text-ink-muted">Quiz analytics</p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight mt-0.5">
              {analytics.quizTitle}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/teacher/quizzes/${quizId}/assign`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rule bg-surface hover:bg-paper text-xs font-medium text-ink transition-colors"
          >
            <Users className="w-3.5 h-3.5 text-cobalt" />
            <span>Assign students</span>
          </Link>
          <Link
            href={`/teacher/quizzes/${quizId}/leaderboard`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-cobalt hover:bg-cobalt-hover text-white text-xs font-semibold transition-colors"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Leaderboard</span>
          </Link>
        </div>
      </div>

      <dl className="grid grid-cols-2 sm:grid-cols-4 rounded-xl border border-rule bg-surface divide-y sm:divide-y-0 sm:divide-x divide-rule">
        <div className="p-4 sm:p-5">
          <dt className="text-xs text-ink-muted">Assigned students</dt>
          <dd className="text-2xl font-semibold text-ink mt-1 tabular-nums">
            {analytics.totalAssigned}
          </dd>
        </div>
        <div className="p-4 sm:p-5">
          <dt className="text-xs text-ink-muted">Completed</dt>
          <dd className="text-2xl font-semibold text-sage mt-1 tabular-nums">
            {analytics.totalCompleted}
          </dd>
        </div>
        <div className="p-4 sm:p-5">
          <dt className="text-xs text-ink-muted">Completion rate</dt>
          <dd className="text-2xl font-semibold text-ink mt-1 tabular-nums">
            {analytics.completionRate}%
          </dd>
        </div>
        <div className="p-4 sm:p-5">
          <dt className="text-xs text-ink-muted">Cohort accuracy</dt>
          <dd className="text-2xl font-semibold text-cobalt mt-1 tabular-nums">
            {analytics.averageAccuracy}%
          </dd>
        </div>
      </dl>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-5 rounded-xl border border-rule bg-surface p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-ink pb-3 border-b border-rule">
            Question accuracy
          </h2>
          {analytics.questionAnalytics.length === 0 ? (
            <p className="text-sm text-ink-muted">No questions recorded.</p>
          ) : (
            <div className="space-y-4">
              {analytics.questionAnalytics.map((q, idx) => (
                <div key={q.questionId} className="space-y-1.5">
                  <div className="flex items-start justify-between gap-3 text-sm">
                    <span className="font-medium text-ink leading-snug">
                      {idx + 1}. {q.questionText}
                    </span>
                    <span className="font-semibold text-ink tabular-nums shrink-0">
                      {q.accuracy}%
                    </span>
                  </div>
                  <ProgressBar value={q.accuracy} size="sm" />
                  <p className="text-xs text-ink-muted tabular-nums">
                    {q.correctCount} of {q.totalAttempts} correct
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-7 rounded-xl border border-rule bg-surface overflow-x-auto">
          <div className="px-6 py-4 border-b border-rule">
            <h2 className="font-display text-xl font-semibold text-ink">Student performance</h2>
          </div>

          {analytics.studentPerformance.length === 0 ? (
            <p className="p-6 text-sm text-ink-muted">No students assigned yet.</p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-rule text-xs font-semibold text-ink-muted bg-paper/60">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Score</th>
                  <th className="py-3 px-4 text-right">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule text-sm">
                {analytics.studentPerformance.map((sp) => (
                  <tr key={sp.studentId}>
                    <td className="py-3 px-4">
                      <p className="font-medium text-ink">{sp.studentName}</p>
                      <p className="text-xs text-ink-muted">{sp.studentEmail}</p>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={sp.status === 'COMPLETED' ? 'success' : 'warning'} size="sm">
                        {sp.status === 'COMPLETED'
                          ? sp.completedAt
                            ? `Submitted ${formatDate(sp.completedAt)}`
                            : 'Completed'
                          : 'Pending'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-ink">
                      {sp.attempt ? `${sp.attempt.correctAnswers}/${sp.attempt.totalQuestions}` : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums">
                      {sp.attempt ? `${sp.attempt.accuracy}%` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}
