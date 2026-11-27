'use client';

import React, { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

const SAMPLE_OPTIONS = [
  { id: 'a', label: 'A', text: 'Send isCorrect flags to the browser and grade in React' },
  { id: 'b', label: 'B', text: 'Strip answer keys from student payloads and score on the server' },
  { id: 'c', label: 'C', text: 'Store correct answers in localStorage during the attempt' },
  { id: 'd', label: 'D', text: 'Allow unlimited re-submissions per assignment' },
] as const;

const CORRECT_ID = 'b';

export function HomeSampleQuiz() {
  const [selectedId, setSelectedId] = useState<string>('b');
  const [checked, setChecked] = useState<boolean>(false);

  const isCorrect = selectedId === CORRECT_ID;

  return (
    <div id="sample" className="rounded-xl border border-rule bg-surface p-6 space-y-5">
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-rule">
        <div>
          <p className="text-xs font-medium text-ink-muted">Sample assessment item</p>
          <h2 className="font-display text-lg font-semibold text-ink mt-0.5">
            Server-side grading check
          </h2>
        </div>
        <span className="text-xs font-medium text-cobalt bg-cobalt-soft px-2.5 py-1 rounded-md tabular-nums">
          Question 1 of 1
        </span>
      </div>

      <p className="text-sm font-medium text-ink leading-relaxed">
        How does JoraIQ.AI prevent students from inspecting correct answers before submitting an assigned quiz?
      </p>

      <div className="space-y-2" role="radiogroup" aria-label="Sample quiz options">
        {SAMPLE_OPTIONS.map((opt) => {
          const isSelected = selectedId === opt.id;
          const showCorrect = checked && opt.id === CORRECT_ID;
          const showWrong = checked && isSelected && !isCorrect;

          let rowStyle = 'border-rule bg-surface hover:bg-paper text-ink';
          if (showCorrect) {
            rowStyle = 'border-sage bg-sage-soft text-ink';
          } else if (showWrong) {
            rowStyle = 'border-rose-400 bg-rose-50 text-ink';
          } else if (isSelected) {
            rowStyle = 'border-cobalt bg-cobalt-soft text-ink';
          }

          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => {
                setSelectedId(opt.id);
                setChecked(false);
              }}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors flex items-start gap-3 ${rowStyle}`}
            >
              <span
                className={`w-5 h-5 rounded text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 ${
                  showCorrect
                    ? 'bg-sage text-white'
                    : showWrong
                      ? 'bg-rose-700 text-white'
                      : isSelected
                        ? 'bg-cobalt text-white'
                        : 'bg-paper border border-rule text-ink-muted'
                }`}
              >
                {opt.label}
              </span>
              <span className="leading-snug">{opt.text}</span>
            </button>
          );
        })}
      </div>

      <div className="pt-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setChecked(true)}
          className="px-4 py-2 rounded-lg bg-cobalt hover:bg-cobalt-hover text-white text-xs font-semibold transition-colors"
        >
          Check answer
        </button>

        {checked ? (
          <div className="flex items-center gap-1.5 text-xs font-medium tabular-nums">
            {isCorrect ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-sage shrink-0" />
                <span className="text-sage">100.0% · Rank 1 (tied scores share rank)</span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 text-rose-700 shrink-0" />
                <span className="text-rose-700">0.0% · Answer keys stay server-side</span>
              </>
            )}
          </div>
        ) : (
          <span className="text-xs text-ink-subtle">Single-attempt enforcement</span>
        )}
      </div>
    </div>
  );
}
