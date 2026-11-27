'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

export function AuthRedirectGate() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(user.role === 'TEACHER' ? '/teacher/dashboard' : '/student/dashboard');
    }
  }, [user, isLoading, router]);

  return null;
}
