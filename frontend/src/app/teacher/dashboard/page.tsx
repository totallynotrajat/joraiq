'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { Quiz } from '../../../types';
import { Badge } from '../../../components/Badge';
import { ProgressBar } from '../../../components/ProgressBar';
import { ConfirmDialog } from '../../../components/ConfirmDialog';
import { formatDate } from '../../../lib/utils';
import { PlusCircle, BarChart3, Users, Trophy, Trash2, AlertCircle } from 'lucide-react';

interface TeacherOverview {
  totalQuizzes: number;
  totalAssigned: number;
  totalCompleted: number;
  completionRate: number;
  overallAccuracy: number;
}

export default function TeacherDashboardPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [overview, setOverview] = useState<TeacherOverview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Quiz | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [quizzesData, overviewData] = await Promise.all([
        api.get<Quiz[]>('/quizzes/teacher'),
        api.get<TeacherOverview>('/analytics/overview'),
      ]);
      setQuizzes(quizzesData);
      setOverview(overviewData);
    } catch (err: any) {
      setError(err.message || 'Could not load dashboard data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const quizId = deleteTarget.id;
    setIsDeleting(true);
    setError(null);

    const prevQuizzes = quizzes;
    const prevOverview = overview;

    setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
    if (overview) {
      setOverview({ ...overview, totalQuizzes: Math.max(0, overview.totalQuizzes - 1) });
    }

    try {
      await api.delete(`/quizzes/${quizId}`);
      setDeleteTarget(null);
      const [quizzesData, overviewData] = await Promise.all([
        api.get<Quiz[]>('/quizzes/teacher'),
        api.get<TeacherOverview>('/analytics/overview'),
      ]);
      setQuizzes(quizzesData);
      setOverview(overviewData);
    } catch (err: any) {
      setQuizzes(prevQuizzes);
      if (prevOverview) setOverview(prevOverview);
      setError(err.message || 'Could not delete quiz. Try again.');
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-rule">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
            Teacher dashboard
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Create assessments, assign student cohorts, and review submission accuracy.
          </p>
        </div>

        <Link
          href="/teacher/quizzes/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-cobalt hover:bg-cobalt-hover text-white text-sm font-semibold transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create quiz</span>
        </Link>
      </div>

      {error ? (
        <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : null}

      {overview ? (
        <dl className="grid grid-cols-2 lg:grid-cols-5 rounded-xl border border-rule bg-surface divide-y lg:divide-y-0 lg:divide-x divide-rule">
          <div className="p-4 sm:p-5">
            <dt className="text-xs text-ink-muted">Quizzes</dt>
            <dd className="text-2xl font-semibold text-ink mt-1 tabular-nums">
              {overview.totalQuizzes}
            </dd>
          </div>
          <div className="p-4 sm:p-5">
            <dt className="text-xs text-ink-muted">Assigned</dt>
            <dd className="text-2xl font-semibold text-ink mt-1 tabular-nums">
              {overview.totalAssigned}
            </dd>
          </div>
          <div className="p-4 sm:p-5">
            <dt className="text-xs text-ink-muted">Completed</dt>
            <dd className="text-2xl font-semibold text-sage mt-1 tabular-nums">
              {overview.totalCompleted}
            </dd>
          </div>
          <div className="p-4 sm:p-5">
            <dt className="text-xs text-ink-muted">Completion rate</dt>
            <dd className="text-2xl font-semibold text-ink mt-1 tabular-nums">
              {overview.completionRate}%
            </dd>
          </div>
          <div className="p-4 sm:p-5 col-span-2 lg:col-span-1">
            <dt className="text-xs text-ink-muted">Cohort accuracy</dt>
            <dd className="text-2xl font-semibold text-cobalt mt-1 tabular-nums">
              {overview.overallAccuracy}%
            </dd>
          </div>
        </dl>
      ) : null}

      {isLoading ? (
        <div className="rounded-xl border border-rule bg-surface p-10 text-center">
          <p className="text-sm text-ink-muted">Loading quizzes...</p>
        </div>
      ) : quizzes.length === 0 ? (
        <div className="rounded-xl border border-rule bg-surface p-10 text-center space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-ink">No quizzes yet</h2>
            <p className="text-sm text-ink-muted max-w-md mx-auto">
              Create your first multiple-choice quiz to start assigning students and collecting analytics.
            </p>
          </div>
          <Link
            href="/teacher/quizzes/create"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cobalt hover:bg-cobalt-hover text-white text-sm font-semibold transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create first quiz</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {quizzes.map((quiz) => {
            const totalAssigned = quiz.totalAssigned || 0;
            const totalCompleted = quiz.totalCompleted || 0;
            const completionPct =
              totalAssigned > 0 ? Math.round((totalCompleted / totalAssigned) * 100) : 0;

            return (
              <article
                key={quiz.id}
                className="rounded-xl border border-rule bg-surface p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-display text-xl font-semibold text-ink truncate">
                      {quiz.title}
                    </h2>
                    <Badge variant="neutral" size="sm">
                      {quiz.totalQuestions || 0} questions
                    </Badge>
                    <span className="text-xs text-ink-subtle">
                      Created {formatDate(quiz.createdAt)}
                    </span>
                  </div>

                  {quiz.description ? (
                    <p className="text-sm text-ink-muted line-clamp-2 max-w-2xl">
                      {quiz.description}
                    </p>
                  ) : null}

                  <div className="pt-2 flex flex-wrap items-center gap-6 text-xs">
                    <div className="min-w-[160px] space-y-1">
                      <div className="flex justify-between text-ink-muted tabular-nums">
                        <span>Completion</span>
                        <span className="font-semibold text-ink">
                          {totalCompleted}/{totalAssigned} ({completionPct}%)
                        </span>
                      </div>
                      <ProgressBar value={completionPct} size="sm" color="cobalt" />
                    </div>

                    <div>
                      <span className="text-ink-muted block">Average accuracy</span>
                      <span className="text-sm font-semibold text-ink tabular-nums">
                        {quiz.averageAccuracy ?? 0}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href={`/teacher/quizzes/${quiz.id}/assign`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rule bg-surface hover:bg-paper text-xs font-medium text-ink transition-colors"
                  >
                    <Users className="w-3.5 h-3.5 text-cobalt" />
                    <span>Assign</span>
                  </Link>
                  <Link
                    href={`/teacher/quizzes/${quiz.id}/analytics`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rule bg-surface hover:bg-paper text-xs font-medium text-ink transition-colors"
                  >
                    <BarChart3 className="w-3.5 h-3.5 text-sage" />
                    <span>Analytics</span>
                  </Link>
                  <Link
                    href={`/teacher/quizzes/${quiz.id}/leaderboard`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rule bg-surface hover:bg-paper text-xs font-medium text-ink transition-colors"
                  >
                    <Trophy className="w-3.5 h-3.5 text-amber-700" />
                    <span>Leaderboard</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(quiz)}
                    aria-label={`Delete ${quiz.title}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rule bg-surface hover:bg-rose-50 hover:border-rose-200 text-xs font-medium text-ink-muted hover:text-rose-700 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete quiz?"
        description={`Deleting "${deleteTarget?.title || ''}" permanently removes all questions, student assignments, and recorded attempts.`}
        confirmLabel="Delete quiz"
        tone="danger"
        isBusy={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
