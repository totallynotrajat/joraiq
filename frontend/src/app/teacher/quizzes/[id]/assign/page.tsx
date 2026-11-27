'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../../../../lib/api';
import { Quiz, QuizAssignment } from '../../../../../types';
import { Badge } from '../../../../../components/Badge';
import { formatDate } from '../../../../../lib/utils';
import {
  ArrowLeft,
  Search,
  CheckSquare,
  Square,
  BarChart3,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

interface StudentUser {
  id: string;
  name: string;
  email: string;
  totalAssigned: number;
  totalCompleted: number;
}

export default function AssignQuizPage() {
  const params = useParams();
  const quizId = params.id as string;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [allStudents, setAllStudents] = useState<StudentUser[]>([]);
  const [assignments, setAssignments] = useState<QuizAssignment[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isAssigning, setIsAssigning] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    setError(null);
    try {
      const [quizData, studentsData, assignmentsData] = await Promise.all([
        api.get<Quiz>(`/quizzes/${quizId}/teacher`),
        api.get<StudentUser[]>('/users/students'),
        api.get<QuizAssignment[]>(`/quizzes/${quizId}/assignments`),
      ]);
      setQuiz(quizData);
      setAllStudents(studentsData);
      setAssignments(assignmentsData);

      const assignedSet = new Set(assignmentsData.map((a) => a.studentId));
      setSelectedIds(studentsData.filter((s) => !assignedSet.has(s.id)).map((s) => s.id));
    } catch (err: any) {
      setError(err.message || 'Could not load assignment data.');
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [quizId]);

  useEffect(() => {
    if (quizId) {
      loadData();
    }
  }, [quizId, loadData]);

  const assignedSet = useMemo(
    () => new Set(assignments.map((a) => a.studentId).filter(Boolean) as string[]),
    [assignments],
  );

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allStudents;
    return allStudents.filter(
      (s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q),
    );
  }, [allStudents, searchQuery]);

  const toggleSelect = (studentId: string) => {
    if (assignedSet.has(studentId)) return;
    setSelectedIds((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId],
    );
  };

  const selectAllUnassigned = () => {
    setSelectedIds(
      filteredStudents.filter((s) => !assignedSet.has(s.id)).map((s) => s.id),
    );
  };

  const handleAssign = async () => {
    if (selectedIds.length === 0) return;
    setIsAssigning(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const res = await api.post<{ message: string; assignedCount: number }>(
        `/quizzes/${quizId}/assign`,
        { studentIds: selectedIds },
      );
      setSuccessMessage(res.message || `Assigned quiz to ${res.assignedCount} student(s).`);
      await loadData(true);
    } catch (err: any) {
      setError(err.message || 'Could not assign students.');
    } finally {
      setIsAssigning(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="text-sm text-ink-muted">Loading student roster...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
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
            <p className="text-xs font-medium text-ink-muted">Cohort assignment</p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight mt-0.5">
              {quiz?.title || 'Assign quiz'}
            </h1>
          </div>
        </div>

        <Link
          href={`/teacher/quizzes/${quizId}/analytics`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rule bg-surface hover:bg-paper text-xs font-medium text-ink transition-colors"
        >
          <BarChart3 className="w-3.5 h-3.5 text-sage" />
          <span>View analytics</span>
        </Link>
      </div>

      {error ? (
        <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : null}

      {successMessage ? (
        <div className="p-3.5 rounded-lg bg-sage-soft border border-sage/25 text-sage text-sm flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Student Selection */}
        <section className="lg:col-span-7 rounded-xl border border-rule bg-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-rule">
            <h2 className="font-display text-xl font-semibold text-ink">Select students</h2>
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={selectAllUnassigned}
                className="font-medium text-cobalt hover:underline"
              >
                Select unassigned
              </button>
              <span className="text-rule">|</span>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="font-medium text-ink-muted hover:text-ink"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search registered students"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-rule bg-surface"
            />
          </div>

          {filteredStudents.length === 0 ? (
            <p className="text-sm text-ink-muted py-6 text-center">
              No matching students registered yet.
            </p>
          ) : (
            <div className="divide-y divide-rule border border-rule rounded-lg max-h-[380px] overflow-y-auto">
              {filteredStudents.map((s) => {
                const isAssigned = assignedSet.has(s.id);
                const isSelected = selectedSet.has(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={isAssigned}
                    onClick={() => toggleSelect(s.id)}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                      isAssigned
                        ? 'bg-paper/70 opacity-70 cursor-default'
                        : isSelected
                          ? 'bg-cobalt-soft/60'
                          : 'hover:bg-paper/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {isAssigned ? (
                        <CheckCircle2 className="w-4 h-4 text-sage shrink-0" />
                      ) : isSelected ? (
                        <CheckSquare className="w-4 h-4 text-cobalt shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-ink-subtle shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink truncate">{s.name}</p>
                        <p className="text-xs text-ink-muted truncate">{s.email}</p>
                      </div>
                    </div>

                    {isAssigned ? <Badge variant="success" size="sm">Assigned</Badge> : null}
                  </button>
                );
              })}
            </div>
          )}

          <div className="pt-2 flex items-center justify-between gap-3">
            <span className="text-xs text-ink-muted tabular-nums">
              {selectedIds.length} student(s) selected
            </span>
            <button
              type="button"
              onClick={handleAssign}
              disabled={isAssigning || selectedIds.length === 0}
              className="px-4 py-2 rounded-lg bg-cobalt hover:bg-cobalt-hover text-white text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {isAssigning ? 'Assigning...' : 'Assign quiz'}
            </button>
          </div>
        </section>

        {/* Current Roster */}
        <section className="lg:col-span-5 rounded-xl border border-rule bg-surface p-6 space-y-4">
          <div className="pb-3 border-b border-rule flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-ink">Assigned roster</h2>
            <span className="text-xs font-semibold text-ink-muted tabular-nums">
              {assignments.length} total
            </span>
          </div>

          {assignments.length === 0 ? (
            <p className="text-sm text-ink-muted py-6 text-center">
              No students assigned to this quiz yet.
            </p>
          ) : (
            <ul className="divide-y divide-rule">
              {assignments.map((a) => (
                <li key={a.assignmentId} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{a.studentName}</p>
                    <p className="text-xs text-ink-muted">
                      Assigned {formatDate(a.assignedAt)}
                    </p>
                  </div>
                  <Badge variant={a.status === 'COMPLETED' ? 'success' : 'warning'} size="sm">
                    {a.status === 'COMPLETED'
                      ? `${a.attempt?.accuracy ?? 0}%`
                      : 'Pending'}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
