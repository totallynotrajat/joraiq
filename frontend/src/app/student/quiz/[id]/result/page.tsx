'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../../../../lib/api';
import { QuizAttempt } from '../../../../../types';
import { Badge } from '../../../../../components/Badge';
import { ProgressBar } from '../../../../../components/ProgressBar';
import { formatDate } from '../../../../../lib/utils';
import { Trophy, CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';

export default function QuizResultPage() {
  const params = useParams();
  const quizId = params.id as string;

  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadResult() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.get<QuizAttempt>(`/quizzes/${quizId}/result`);
        if (!active) return;
        setAttempt(data);
      } catch (err: any) {
        if (active) setError(err.message || 'Could not load quiz result.');
      } finally {
        if (active) setIsLoading(false);
      }
    }

    if (quizId) {
      loadResult();
    }
    return () => {
      active = false;
    };
  }, [quizId]);

  useEffect(() => {
    if (!isLoading && attempt && attempt.accuracy >= 70) {
      import('canvas-confetti')
        .then((mod) => {
          mod.default({
            particleCount: 70,
            spread: 65,
            origin: { y: 0.6 },
            colors: ['#1E40AF', '#15803D', '#D97706'],
          });
        })
        .catch(() => undefined);
    }
  }, [isLoading, attempt]);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-sm text-ink-muted">Loading quiz results...</p>
      </div>
    );
  }

  if (error || !attempt) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 space-y-4">
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          {error || 'No result found.'}
        </div>
        <Link
          href="/student/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-rule bg-surface text-sm font-medium text-ink"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to my quizzes</span>
        </Link>
      </div>
    );
  }

  const breakdown = attempt.breakdown || [];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-rule">
        <div className="flex items-start gap-3">
          <Link
            href="/student/dashboard"
            aria-label="Back to my quizzes"
            className="mt-1 p-2 rounded-lg border border-rule bg-surface hover:bg-paper text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="success" size="sm">Completed</Badge>
              <span className="text-xs font-medium text-ink-muted">
                Submitted {formatDate(attempt.submittedAt)}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight mt-1">
              {attempt.quizTitle || 'Quiz result'}
            </h1>
          </div>
        </div>

        <Link
          href={`/student/quiz/${quizId}/leaderboard`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cobalt hover:bg-cobalt-hover text-white text-xs font-semibold transition-colors"
        >
          <Trophy className="w-3.5 h-3.5" />
          <span>View leaderboard</span>
        </Link>
      </div>

      {/* Score Summary */}
      <section className="rounded-xl border border-rule bg-surface p-6 space-y-4">
        <dl className="grid grid-cols-3 divide-x divide-rule">
          <div className="pr-4">
            <dt className="text-xs text-ink-muted">Accuracy</dt>
            <dd
              className={`text-3xl font-semibold mt-1 tabular-nums ${
                attempt.accuracy >= 80
                  ? 'text-sage'
                  : attempt.accuracy >= 50
                    ? 'text-amber-700'
                    : 'text-rose-700'
              }`}
            >
              {attempt.accuracy.toFixed(1)}%
            </dd>
          </div>
          <div className="px-4">
            <dt className="text-xs text-ink-muted">Correct</dt>
            <dd className="text-3xl font-semibold text-ink mt-1 tabular-nums">
              {attempt.correctAnswers}/{attempt.totalQuestions}
            </dd>
          </div>
          <div className="pl-4">
            <dt className="text-xs text-ink-muted">Incorrect</dt>
            <dd className="text-3xl font-semibold text-ink-muted mt-1 tabular-nums">
              {attempt.incorrectAnswers}
            </dd>
          </div>
        </dl>

        <ProgressBar value={attempt.accuracy} size="md" />
      </section>

      {/* Answer Breakdown */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-ink">Answer review</h2>
        {breakdown.map((item, idx) => (
          <article key={item.questionId} className="rounded-xl border border-rule bg-surface p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-sm sm:text-base font-semibold text-ink leading-snug">
                {idx + 1}. {item.questionText}
              </h3>
              <Badge variant={item.isCorrect ? 'success' : 'danger'} size="sm">
                {item.isCorrect ? 'Correct' : 'Incorrect'}
              </Badge>
            </div>

            <div className="space-y-2">
              {item.options.map((opt) => {
                const isSelected = opt.isSelected;
                const isCorrect = Boolean(opt.isCorrect);

                let style = 'border-rule bg-surface text-ink-muted';
                if (isCorrect) {
                  style = 'border-sage bg-sage-soft text-ink font-medium';
                } else if (isSelected && !isCorrect) {
                  style = 'border-rose-300 bg-rose-50 text-rose-900';
                }

                return (
                  <div
                    key={opt.id}
                    className={`px-3.5 py-2.5 rounded-lg border text-sm flex items-center justify-between gap-3 ${style}`}
                  >
                    <span>{opt.text}</span>
                    <span className="inline-flex items-center gap-1.5 text-xs shrink-0">
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-sage" />
                          <span className="text-sage font-semibold">Correct answer</span>
                        </>
                      ) : isSelected ? (
                        <>
                          <XCircle className="w-4 h-4 text-rose-700" />
                          <span className="text-rose-700 font-semibold">Your choice</span>
                        </>
                      ) : null}
                    </span>
                  </div>
                );
              })}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
