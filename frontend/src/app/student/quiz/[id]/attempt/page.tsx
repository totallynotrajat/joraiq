'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../../../../lib/api';
import { Question } from '../../../../../types';
import { ProgressBar } from '../../../../../components/ProgressBar';
import { ConfirmDialog } from '../../../../../components/ConfirmDialog';
import { ArrowLeft, AlertCircle } from 'lucide-react';

interface QuizTakeData {
  quiz: {
    id: string;
    title: string;
    description?: string;
    questions: Question[];
  };
  assignmentId: string;
  status: 'PENDING' | 'COMPLETED';
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizAttemptPage() {
  const params = useParams();
  const router = useRouter();
  const quizId = params.id as string;

  const [quizData, setQuizData] = useState<QuizTakeData | null>(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadQuizForTake() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await api.get<QuizTakeData>(`/quizzes/${quizId}/take`);
        if (!active) return;
        if (data.status === 'COMPLETED') {
          router.replace(`/student/quiz/${quizId}/result`);
          return;
        }
        setQuizData(data);
      } catch (err: any) {
        if (active) setError(err.message || 'Could not load quiz.');
      } finally {
        if (active) setIsLoading(false);
      }
    }

    if (quizId) {
      loadQuizForTake();
    }
    return () => {
      active = false;
    };
  }, [quizId, router]);

  const selectOption = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmit = async () => {
    if (!quizData) return;
    setIsSubmitting(true);
    setError(null);

    try {
      const answersArray = Object.entries(answers).map(([questionId, selectedOptionId]) => ({
        questionId,
        selectedOptionId,
      }));

      await api.post(`/quizzes/${quizId}/submit`, {
        assignmentId: quizData.assignmentId,
        answers: answersArray,
      });

      setConfirmOpen(false);
      router.replace(`/student/quiz/${quizId}/result`);
    } catch (err: any) {
      setError(err.message || 'Could not submit answers. Try again.');
      setConfirmOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <p className="text-sm text-ink-muted">Loading quiz...</p>
      </div>
    );
  }

  if (error && !quizData) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 space-y-4">
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          {error}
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

  if (!quizData) return null;

  const questions = quizData.quiz.questions;
  const totalQuestions = questions.length;
  const currentQuestion = questions[currentQIndex];
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = totalQuestions - answeredCount;
  const progressPercentage = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="space-y-4 pb-5 border-b border-rule">
        <Link
          href="/student/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to my quizzes</span>
        </Link>

        <div className="flex items-baseline justify-between gap-4">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
            {quizData.quiz.title}
          </h1>
          <span className="text-xs font-semibold text-ink-muted tabular-nums shrink-0">
            {answeredCount}/{totalQuestions} answered
          </span>
        </div>

        <ProgressBar value={progressPercentage} size="sm" color="sage" />
      </div>

      {error ? (
        <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : null}

      {/* Question Index Strip */}
      <div className="flex flex-wrap gap-1.5" aria-label="Question navigation">
        {questions.map((q, idx) => {
          const isCurrent = idx === currentQIndex;
          const isAnswered = Boolean(answers[q.id]);
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentQIndex(idx)}
              className={`w-8 h-8 rounded-md text-xs font-semibold tabular-nums transition-colors ${
                isCurrent
                  ? 'bg-ink text-white'
                  : isAnswered
                    ? 'bg-sage-soft text-sage border border-sage/30'
                    : 'bg-surface border border-rule text-ink-muted hover:text-ink'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {currentQuestion ? (
        <section className="rounded-xl border border-rule bg-surface p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink-muted tabular-nums">
              Question {currentQIndex + 1} of {totalQuestions}
            </p>
            <h2 className="text-lg font-semibold text-ink leading-relaxed max-w-[70ch]">
              {currentQuestion.text}
            </h2>
          </div>

          <div className="space-y-2.5" role="radiogroup" aria-label={`Options for question ${currentQIndex + 1}`}>
            {currentQuestion.options.map((opt, optIdx) => {
              const isSelected = answers[currentQuestion.id] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => selectOption(currentQuestion.id, opt.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors flex items-start gap-3 ${
                    isSelected
                      ? 'border-cobalt bg-cobalt-soft text-ink font-medium'
                      : 'border-rule bg-surface hover:bg-paper text-ink'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected
                        ? 'bg-cobalt text-white'
                        : 'bg-paper border border-rule text-ink-muted'
                    }`}
                  >
                    {OPTION_LETTERS[optIdx] || optIdx + 1}
                  </span>
                  <span className="leading-relaxed">{opt.text}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-rule flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentQIndex === 0}
              onClick={() => setCurrentQIndex((i) => Math.max(0, i - 1))}
              className="px-4 py-2 rounded-lg border border-rule bg-surface hover:bg-paper text-sm font-medium text-ink disabled:opacity-40 disabled:pointer-events-none"
            >
              Previous
            </button>

            {currentQIndex < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentQIndex((i) => Math.min(totalQuestions - 1, i + 1))}
                className="px-4 py-2 rounded-lg bg-ink hover:bg-ink/90 text-white text-sm font-semibold"
              >
                Next question
              </button>
            ) : (
              <button
                type="button"
                disabled={unansweredCount > 0}
                onClick={() => setConfirmOpen(true)}
                className="px-5 py-2 rounded-lg bg-sage hover:bg-emerald-800 text-white text-sm font-semibold disabled:opacity-45 disabled:pointer-events-none"
              >
                Submit answers
              </button>
            )}
          </div>
        </section>
      ) : null}

      {unansweredCount > 0 ? (
        <p className="text-xs text-ink-muted text-right tabular-nums">
          Answer all questions to submit ({answeredCount} of {totalQuestions} answered).
        </p>
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        title="Submit quiz answers?"
        description="Once submitted, your answers are graded immediately and cannot be changed."
        confirmLabel="Submit answers"
        isBusy={isSubmitting}
        onConfirm={handleSubmit}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
