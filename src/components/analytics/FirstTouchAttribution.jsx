'use client';

// Variable Mapping: e -> user, t -> profile, n -> requested, r -> createdAt
import { useEffect, useRef } from 'react';
import { useUser } from '@/hooks/useUser'; // NOTE: module id: 201220
import { captureFirstTouchAttribution } from '@/lib/attribution/captureFirstTouchAttribution'; // NOTE: module id: 746374
import { getFirstTouchAttribution } from '@/lib/attribution/getFirstTouchAttribution'; // NOTE: module id: 746374

// NOTE: module id: 830380
export function FirstTouchAttribution() {
  const { user, profile } = useUser();
  const requested = useRef(false);
  useEffect(() => {
    captureFirstTouchAttribution();
  }, []);

  useEffect(() => {
    if (!user || !profile || requested.current || profile.ft_at || profile.ft_channel) return;
    const createdAt = profile.created_at ? new Date(profile.created_at).getTime() : 0;
    if (!createdAt || Date.now() - createdAt > 604800000) return;

    requested.current = true;
    fetch('/api/attribution/backfill', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(getFirstTouchAttribution()),
    }).catch(() => {});
  }, [user, profile]);
  return null;
}
