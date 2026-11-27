'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { QuizAssignment } from '../../../types';
import { Badge } from '../../../components/Badge';
import { ProgressBar } from '../../../components/ProgressBar';
import { formatDate } from '../../../lib/utils';
import { Clock, CheckCircle2, Trophy, AlertCircle, BookOpen } from 'lucide-react';

export default function StudentDashboardPage() {
  const [assignments, setAssignments] = useState<QuizAssignment[]>([]);
  const [activeTab, setActiveTab] = useState<'PENDING' | 'COMPLETED'>('PENDING');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchAssignments() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.get<QuizAssignment[]>('/student/quizzes');
        if (active) setAssignments(data);
      } catch (err: any) {
        if (active) setError(err.message || 'Could not load assigned quizzes.');
      } finally {
        if (active) setIsLoading(false);
      }
    }
    fetchAssignments();
    return () => {
      active = false;
    };
  }, []);

  const { pendingList, completedList, avgAccuracy } = useMemo(() => {
    const pending: QuizAssignment[] = [];
    const completed: QuizAssignment[] = [];
    let accuracySum = 0;

    for (const item of assignments) {
      if (item.status === 'COMPLETED') {
        completed.push(item);
        accuracySum += item.attempt?.accuracy || 0;
      } else {
        pending.push(item);
      }
    }

    const avg =
      completed.length > 0 ? Math.round((accuracySum / completed.length) * 10) / 10 : 0;

    return { pendingList: pending, completedList: completed, avgAccuracy: avg };
  }, [assignments]);

  const displayedList = activeTab === 'PENDING' ? pendingList : completedList;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="pb-6 border-b border-rule">
        <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
          My quizzes
        </h1>
        <p className="text-sm text-ink-muted mt-1">
          Complete assigned quizzes, review your answer breakdowns, and check class standings.
        </p>
      </div>

      {error ? (
        <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : null}

      <dl className="grid grid-cols-1 sm:grid-cols-3 rounded-xl border border-rule bg-surface divide-y sm:divide-y-0 sm:divide-x divide-rule">
        <div className="p-4 sm:p-5">
          <dt className="text-xs text-ink-muted">Pending quizzes</dt>
          <dd className="text-2xl font-semibold text-amber-700 mt-1 tabular-nums">
            {pendingList.length}
          </dd>
        </div>
        <div className="p-4 sm:p-5">
          <dt className="text-xs text-ink-muted">Completed quizzes</dt>
          <dd className="text-2xl font-semibold text-sage mt-1 tabular-nums">
            {completedList.length}
          </dd>
        </div>
        <div className="p-4 sm:p-5">
          <dt className="text-xs text-ink-muted">Average accuracy</dt>
          <dd className="text-2xl font-semibold text-cobalt mt-1 tabular-nums">
            {avgAccuracy}%
          </dd>
        </div>
      </dl>

      <div className="flex items-center gap-2 border-b border-rule pb-3" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'PENDING'}
          onClick={() => setActiveTab('PENDING')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'PENDING'
              ? 'bg-ink text-white'
              : 'bg-surface border border-rule text-ink-muted hover:text-ink'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>Pending ({pendingList.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'COMPLETED'}
          onClick={() => setActiveTab('COMPLETED')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === 'COMPLETED'
              ? 'bg-sage text-white'
              : 'bg-surface border border-rule text-ink-muted hover:text-ink'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Completed ({completedList.length})</span>
        </button>
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-rule bg-surface p-10 text-center">
          <p className="text-sm text-ink-muted">Loading assignments...</p>
        </div>
      ) : displayedList.length === 0 ? (
        <div className="rounded-xl border border-rule bg-surface p-10 text-center space-y-2">
          <BookOpen className="w-6 h-6 text-ink-subtle mx-auto" />
          <p className="text-sm font-medium text-ink">
            {activeTab === 'PENDING'
              ? 'No pending quizzes assigned right now'
              : 'No completed quizzes yet'}
          </p>
          <p className="text-xs text-ink-muted">
            {activeTab === 'PENDING'
              ? 'New quizzes assigned by your teacher will appear here.'
              : 'Finish a pending quiz to unlock your score breakdown and leaderboard.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayedList.map((item) => (
            <article
              key={item.assignmentId}
              className="rounded-xl border border-rule bg-surface p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
            >
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-xl font-semibold text-ink">
                    {item.quizTitle}
                  </h2>
                  <Badge variant={item.status === 'COMPLETED' ? 'success' : 'warning'} size="sm">
                    {item.status === 'COMPLETED' ? 'Completed' : 'Pending'}
                  </Badge>
                </div>

                {item.quizDescription ? (
                  <p className="text-sm text-ink-muted line-clamp-2 max-w-2xl">
                    {item.quizDescription}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted pt-1">
                  <span>{item.totalQuestions} questions</span>
                  {item.teacherName ? <span>Instructor: {item.teacherName}</span> : null}
                  <span>Assigned {formatDate(item.assignedAt)}</span>
                </div>

                {item.status === 'COMPLETED' && item.attempt ? (
                  <div className="pt-2 max-w-xs space-y-1">
                    <div className="flex justify-between text-xs tabular-nums">
                      <span className="text-ink-muted">
                        Score: {item.attempt.correctAnswers}/{item.attempt.totalQuestions}
                      </span>
                      <span className="font-semibold text-ink">
                        {item.attempt.accuracy.toFixed(1)}%
                      </span>
                    </div>
                    <ProgressBar value={item.attempt.accuracy} size="sm" />
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {item.status === 'PENDING' ? (
                  <Link
                    href={`/student/quiz/${item.quizId}/attempt`}
                    className="px-4 py-2 rounded-lg bg-sage hover:bg-emerald-800 text-white text-sm font-semibold transition-colors"
                  >
                    Start quiz
                  </Link>
                ) : (
                  <>
                    <Link
                      href={`/student/quiz/${item.quizId}/result`}
                      className="px-3.5 py-2 rounded-lg border border-rule bg-surface hover:bg-paper text-xs font-semibold text-ink transition-colors"
                    >
                      View result
                    </Link>
                    <Link
                      href={`/student/quiz/${item.quizId}/leaderboard`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cobalt hover:bg-cobalt-hover text-white text-xs font-semibold transition-colors"
                    >
                      <Trophy className="w-3.5 h-3.5" />
                      <span>Leaderboard</span>
                    </Link>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
