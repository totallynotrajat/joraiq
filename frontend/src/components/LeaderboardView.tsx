'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { api } from '../lib/api';
import { LeaderboardEntry } from '../types';
import { Badge } from './Badge';
import { formatDate } from '../lib/utils';
import { ArrowLeft, Search, RefreshCw, Download, BarChart3, Trophy } from 'lucide-react';

interface LeaderboardViewProps {
  quizId: string;
  role: 'TEACHER' | 'STUDENT';
  backHref: string;
  analyticsHref?: string;
}

export function LeaderboardView({
  quizId,
  role,
  backHref,
  analyticsHref,
}: LeaderboardViewProps) {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [quizTitle, setQuizTitle] = useState('');
  const [currentUserEntry, setCurrentUserEntry] = useState<LeaderboardEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTier, setFilterTier] = useState<'all' | 'top' | 'me'>('all');

  const loadLeaderboard = useCallback(
    async (manual = false) => {
      if (manual) setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);

      try {
        const data = await api.get<{
          quizTitle: string;
          leaderboard: LeaderboardEntry[];
          currentUserEntry: LeaderboardEntry | null;
        }>(`/quizzes/${quizId}/leaderboard`);

        const entries = data.leaderboard || [];
        setQuizTitle(data.quizTitle || 'Quiz');
        setLeaderboard(entries);
        setCurrentUserEntry(data.currentUserEntry || null);
      } catch (err: any) {
        setError(err.message || 'Could not load leaderboard.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [quizId],
  );

  useEffect(() => {
    if (
      !isLoading &&
      role === 'STUDENT' &&
      currentUserEntry &&
      (currentUserEntry.rank <= 3 || currentUserEntry.accuracy === 100)
    ) {
      import('canvas-confetti')
        .then((mod) => {
          mod.default({
            particleCount: 65,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#1E40AF', '#15803D', '#D97706'],
          });
        })
        .catch(() => undefined);
    }
  }, [isLoading, role, currentUserEntry]);

  useEffect(() => {
    if (quizId) {
      loadLeaderboard(false);
    }
  }, [quizId, loadLeaderboard]);

  const stats = useMemo(() => {
    const total = leaderboard.length;
    if (total === 0) {
      return { total: 0, avgAccuracy: 0, topAccuracy: 0 };
    }
    let sum = 0;
    let max = 0;
    for (const entry of leaderboard) {
      sum += entry.accuracy;
      if (entry.accuracy > max) max = entry.accuracy;
    }
    return {
      total,
      avgAccuracy: Math.round((sum / total) * 10) / 10,
      topAccuracy: max,
    };
  }, [leaderboard]);

  const filteredLeaderboard = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leaderboard.filter((entry) => {
      const matchesSearch =
        !q ||
        entry.studentName.toLowerCase().includes(q) ||
        entry.studentEmail.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (filterTier === 'top') return entry.accuracy >= 80;
      if (filterTier === 'me') return entry.isCurrentUser;
      return true;
    });
  }, [leaderboard, searchQuery, filterTier]);

  const exportCsv = () => {
    const headers = ['Rank', 'Student', 'Email', 'Score', 'Total Questions', 'Accuracy %', 'Submitted'];
    const rows = leaderboard.map((e) => [
      e.rank,
      `"${e.studentName.replace(/"/g, '""')}"`,
      `"${e.studentEmail.replace(/"/g, '""')}"`,
      e.score,
      e.totalQuestions,
      e.accuracy,
      e.submittedAt,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${quizTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-leaderboard.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="text-sm text-ink-muted">Loading leaderboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-4">
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          {error}
        </div>
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-rule bg-surface text-sm font-medium text-ink hover:bg-paper"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-6 border-b border-rule">
        <div className="flex items-start gap-3">
          <Link
            href={backHref}
            aria-label="Back"
            className="mt-1 p-2 rounded-lg border border-rule bg-surface hover:bg-paper text-ink-muted hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <p className="text-xs font-medium text-ink-muted">Leaderboard · 1224 competition ranking</p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight mt-0.5">
              {quizTitle}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadLeaderboard(true)}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rule bg-surface hover:bg-paper text-xs font-medium text-ink transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          {role === 'TEACHER' && leaderboard.length > 0 ? (
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rule bg-surface hover:bg-paper text-xs font-medium text-ink transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          ) : null}
          {analyticsHref ? (
            <Link
              href={analyticsHref}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-cobalt hover:bg-cobalt-hover text-white text-xs font-semibold transition-colors"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>View analytics</span>
            </Link>
          ) : null}
        </div>
      </div>

      {/* Metrics Strip */}
      <dl className="grid grid-cols-2 sm:grid-cols-4 rounded-xl border border-rule bg-surface divide-y sm:divide-y-0 sm:divide-x divide-rule">
        <div className="p-4 sm:p-5">
          <dt className="text-xs text-ink-muted">Participants</dt>
          <dd className="text-2xl font-semibold text-ink mt-1 tabular-nums">{stats.total}</dd>
        </div>
        <div className="p-4 sm:p-5">
          <dt className="text-xs text-ink-muted">Top accuracy</dt>
          <dd className="text-2xl font-semibold text-sage mt-1 tabular-nums">{stats.topAccuracy}%</dd>
        </div>
        <div className="p-4 sm:p-5">
          <dt className="text-xs text-ink-muted">Class average</dt>
          <dd className="text-2xl font-semibold text-ink mt-1 tabular-nums">{stats.avgAccuracy}%</dd>
        </div>
        <div className="p-4 sm:p-5">
          <dt className="text-xs text-ink-muted">
            {role === 'STUDENT' ? 'Your rank' : 'Tied ranks'}
          </dt>
          <dd className="text-2xl font-semibold text-cobalt mt-1 tabular-nums">
            {role === 'STUDENT'
              ? currentUserEntry
                ? `#${currentUserEntry.rank}`
                : '—'
              : 'Equal ties'}
          </dd>
        </div>
      </dl>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by student name or email"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-rule bg-surface"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilterTier('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filterTier === 'all'
                ? 'bg-ink text-white'
                : 'bg-surface border border-rule text-ink-muted hover:text-ink'
            }`}
          >
            All ({leaderboard.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTier('top')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filterTier === 'top'
                ? 'bg-sage text-white'
                : 'bg-surface border border-rule text-ink-muted hover:text-ink'
            }`}
          >
            80%+ accuracy
          </button>
          {role === 'STUDENT' && currentUserEntry ? (
            <button
              type="button"
              onClick={() => setFilterTier('me')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                filterTier === 'me'
                  ? 'bg-cobalt text-white'
                  : 'bg-surface border border-rule text-ink-muted hover:text-ink'
              }`}
            >
              My position
            </button>
          ) : null}
        </div>
      </div>

      {/* Standings Table */}
      {filteredLeaderboard.length === 0 ? (
        <div className="rounded-xl border border-rule bg-surface p-10 text-center space-y-2">
          <Trophy className="w-6 h-6 text-ink-subtle mx-auto" />
          <p className="text-sm font-medium text-ink">No matching leaderboard entries</p>
          <p className="text-xs text-ink-muted">
            {leaderboard.length === 0
              ? 'Rankings appear here once assigned students submit their attempts.'
              : 'Adjust your search or filter to see more students.'}
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-rule bg-surface overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-rule text-xs font-semibold text-ink-muted bg-paper/60">
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4 text-right">Score</th>
                <th className="py-3 px-4 text-right">Accuracy</th>
                <th className="py-3 px-4 text-right hidden sm:table-cell">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule text-sm">
              {filteredLeaderboard.map((entry) => (
                <tr
                  key={entry.studentId}
                  className={entry.isCurrentUser ? 'bg-cobalt-soft/60' : 'hover:bg-paper/60'}
                >
                  <td className="py-3.5 px-4 font-semibold tabular-nums">
                    <span
                      className={`inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-md text-xs ${
                        entry.rank === 1
                          ? 'bg-amber-100 text-amber-900 font-semibold'
                          : entry.rank <= 3
                            ? 'bg-cobalt-soft text-cobalt font-semibold'
                            : 'bg-paper text-ink-muted border border-rule'
                      }`}
                    >
                      #{entry.rank}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-ink">{entry.studentName}</span>
                      {entry.isCurrentUser ? <Badge variant="primary" size="sm">You</Badge> : null}
                    </div>
                    <p className="text-xs text-ink-muted">{entry.studentEmail}</p>
                  </td>
                  <td className="py-3.5 px-4 text-right font-medium text-ink tabular-nums">
                    {entry.correctAnswers}/{entry.totalQuestions}
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold tabular-nums">
                    <span
                      className={
                        entry.accuracy >= 80
                          ? 'text-sage'
                          : entry.accuracy >= 50
                            ? 'text-amber-700'
                            : 'text-rose-700'
                      }
                    >
                      {entry.accuracy.toFixed(1)}%
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right text-xs text-ink-muted hidden sm:table-cell">
                    {formatDate(entry.submittedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
