'use client';

// Variable Mapping: e -> mounted, n -> setMounted
import { useEffect, useState } from 'react';
import { GlobalErrorTracking } from '@/components/analytics/GlobalErrorTracking'; // NOTE: module id: 837558
import { PostHogAnalytics } from '@/components/analytics/PostHogAnalytics'; // NOTE: module id: 837558

// NOTE: module id: 837558
export function ConsentAwareAnalytics() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted ? (
    <>
      <PostHogAnalytics />
      <GlobalErrorTracking />
    </>
  ) : null;
}
