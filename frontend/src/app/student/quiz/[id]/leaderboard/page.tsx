'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { LeaderboardView } from '../../../../../components/LeaderboardView';

export default function StudentQuizLeaderboardPage() {
  const params = useParams();
  const quizId = params.id as string;

  return (
    <LeaderboardView
      quizId={quizId}
      role="STUDENT"
      backHref={`/student/quiz/${quizId}/result`}
    />
  );
}
