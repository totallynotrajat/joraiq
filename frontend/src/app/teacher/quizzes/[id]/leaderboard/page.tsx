'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { LeaderboardView } from '../../../../../components/LeaderboardView';

export default function TeacherQuizLeaderboardPage() {
  const params = useParams();
  const quizId = params.id as string;

  return (
    <LeaderboardView
      quizId={quizId}
      role="TEACHER"
      backHref="/teacher/dashboard"
      analyticsHref={`/teacher/quizzes/${quizId}/analytics`}
    />
  );
}
