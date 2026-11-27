'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../../../lib/api';
import { PlusCircle, Trash2, CheckCircle2, ArrowLeft, AlertCircle } from 'lucide-react';

interface QuestionFormItem {
  id: string;
  text: string;
  options: { text: string; isCorrect: boolean }[];
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

function createEmptyQuestion(): QuestionFormItem {
  return {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    text: '',
    options: [
      { text: '', isCorrect: true },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
    ],
  };
}

export default function CreateQuizPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState<QuestionFormItem[]>([createEmptyQuestion()]);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [questionErrors, setQuestionErrors] = useState<
    Record<string, { text?: string; options?: Record<number, string> }>
  >({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addQuestion = () => {
    setQuestions((prev) => [...prev, createEmptyQuestion()]);
  };

  const removeQuestion = (qId: string) => {
    if (questions.length <= 1) {
      setError('A quiz must contain at least one question.');
      return;
    }
    setQuestions((prev) => prev.filter((q) => q.id !== qId));
    setQuestionErrors((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  };

  const updateQuestionText = (qId: string, text: string) => {
    setQuestions((prev) => prev.map((q) => (q.id === qId ? { ...q, text } : q)));
    setQuestionErrors((prev) => {
      if (!prev[qId]?.text) return prev;
      return { ...prev, [qId]: { ...prev[qId], text: undefined } };
    });
  };

  const updateOptionText = (qId: string, optIdx: number, text: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== qId) return q;
        const options = q.options.map((o, idx) => (idx === optIdx ? { ...o, text } : o));
        return { ...q, options };
      }),
    );
    setQuestionErrors((prev) => {
      if (!prev[qId]?.options?.[optIdx]) return prev;
      const nextOptions = { ...(prev[qId]?.options || {}) };
      delete nextOptions[optIdx];
      return { ...prev, [qId]: { ...prev[qId], options: nextOptions } };
    });
  };

  const markCorrectOption = (qId: string, optIdx: number) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== qId) return q;
        return {
          ...q,
          options: q.options.map((o, idx) => ({ ...o, isCorrect: idx === optIdx })),
        };
      }),
    );
  };

  const validate = () => {
    let valid = true;
    const nextQErrors: Record<string, { text?: string; options?: Record<number, string> }> = {};

    if (!title.trim()) {
      setTitleError('Enter a quiz title.');
      valid = false;
    } else {
      setTitleError(null);
    }

    for (const q of questions) {
      const err: { text?: string; options?: Record<number, string> } = {};
      if (!q.text.trim()) {
        err.text = 'Enter the question prompt.';
        valid = false;
      }
      const optErrs: Record<number, string> = {};
      q.options.forEach((opt, idx) => {
        if (!opt.text.trim()) {
          optErrs[idx] = 'Enter option text.';
          valid = false;
        }
      });
      if (Object.keys(optErrs).length > 0) {
        err.options = optErrs;
      }
      if (err.text || err.options) {
        nextQErrors[q.id] = err;
      }
    }

    setQuestionErrors(nextQErrors);
    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const created = await api.post<{ id: string }>('/quizzes', {
        title: title.trim(),
        description: description.trim() || undefined,
        questions: questions.map((q) => ({
          text: q.text.trim(),
          options: q.options.map((o) => ({
            text: o.text.trim(),
            isCorrect: o.isCorrect,
          })),
        })),
      });
      router.push(`/teacher/quizzes/${created.id}/assign`);
    } catch (err: any) {
      setError(err.message || 'Could not save quiz. Check all fields and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex items-start gap-3 pb-6 border-b border-rule">
        <Link
          href="/teacher/dashboard"
          aria-label="Back to dashboard"
          className="mt-1 p-2 rounded-lg border border-rule bg-surface hover:bg-paper text-ink-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink tracking-tight">
            Create quiz
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Add questions with four options each and mark one correct answer per question.
          </p>
        </div>
      </div>

      {error ? (
        <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <section className="rounded-xl border border-rule bg-surface p-6 space-y-4">
          <div>
            <label htmlFor="quiz-title" className="block text-xs font-semibold text-ink mb-1.5">
              Quiz title
            </label>
            <input
              id="quiz-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (titleError) setTitleError(null);
              }}
              placeholder="e.g. Linear Algebra Checkpoint 1"
              className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-surface ${
                titleError ? 'border-rose-400 bg-rose-50/40' : 'border-rule'
              }`}
            />
            {titleError ? <p className="text-xs text-rose-700 mt-1.5">{titleError}</p> : null}
          </div>

          <div>
            <label htmlFor="quiz-desc" className="block text-xs font-semibold text-ink mb-1.5">
              Description (optional)
            </label>
            <textarea
              id="quiz-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Topics covered or instructions for students"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-rule bg-surface"
            />
          </div>
        </section>

        <div className="space-y-4">
          {questions.map((q, qIdx) => {
            const qErr = questionErrors[q.id];
            return (
              <section key={q.id} className="rounded-xl border border-rule bg-surface p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-rule">
                  <span className="text-xs font-semibold text-ink-muted tabular-nums">
                    Question {qIdx + 1} of {questions.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeQuestion(q.id)}
                    disabled={questions.length <= 1}
                    className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-rose-700 disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>

                <div>
                  <label
                    htmlFor={`q-text-${q.id}`}
                    className="block text-xs font-semibold text-ink mb-1.5"
                  >
                    Question prompt
                  </label>
                  <input
                    id={`q-text-${q.id}`}
                    type="text"
                    value={q.text}
                    onChange={(e) => updateQuestionText(q.id, e.target.value)}
                    placeholder="Write the question prompt"
                    className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-surface ${
                      qErr?.text ? 'border-rose-400 bg-rose-50/40' : 'border-rule'
                    }`}
                  />
                  {qErr?.text ? <p className="text-xs text-rose-700 mt-1.5">{qErr.text}</p> : null}
                </div>

                <div className="space-y-2.5">
                  <span className="block text-xs font-semibold text-ink">
                    Answer options (select the correct answer)
                  </span>
                  {q.options.map((opt, optIdx) => {
                    const optErr = qErr?.options?.[optIdx];
                    return (
                      <div key={optIdx} className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => markCorrectOption(q.id, optIdx)}
                            aria-label={`Mark option ${OPTION_LABELS[optIdx]} as correct`}
                            aria-pressed={opt.isCorrect}
                            className={`w-8 h-9 rounded-lg border text-xs font-semibold flex items-center justify-center shrink-0 transition-colors ${
                              opt.isCorrect
                                ? 'bg-sage border-sage text-white'
                                : 'bg-paper border-rule text-ink-muted hover:text-ink'
                            }`}
                          >
                            {opt.isCorrect ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : (
                              OPTION_LABELS[optIdx]
                            )}
                          </button>
                          <input
                            type="text"
                            value={opt.text}
                            onChange={(e) => updateOptionText(q.id, optIdx, e.target.value)}
                            placeholder={`Option ${OPTION_LABELS[optIdx]}`}
                            className={`flex-1 px-3.5 py-2 text-sm rounded-lg border bg-surface ${
                              optErr ? 'border-rose-400 bg-rose-50/40' : 'border-rule'
                            }`}
                          />
                        </div>
                        {optErr ? <p className="text-xs text-rose-700 pl-10">{optErr}</p> : null}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={addQuestion}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-rule bg-surface hover:bg-paper text-sm font-medium text-ink transition-colors"
          >
            <PlusCircle className="w-4 h-4 text-cobalt" />
            <span>Add question</span>
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-lg bg-cobalt hover:bg-cobalt-hover text-white text-sm font-semibold transition-colors disabled:opacity-60"
          >
            {isSubmitting ? 'Saving quiz...' : 'Save quiz'}
          </button>
        </div>
      </form>
    </div>
  );
}
