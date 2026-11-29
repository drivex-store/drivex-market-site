'use client';

// Variable Mapping: e -> router, t -> hash, r -> params, o -> error, i -> code, a -> description
import { useEffect } from 'react';
import { useTransitionRouter } from '@/hooks/useTransitionRouter'; // NOTE: module id: 676040
import { toast } from '@/lib/toast'; // NOTE: module id: 846696

// NOTE: module id: 809335
export default function AuthHashError() {
  const router = useTransitionRouter();
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || !hash.includes('error=')) return;

    const params = new URLSearchParams(hash.substring(1));
    const error = params.get('error');
    const code = params.get('error_code');
    const description = params.get('error_description');
    if (!error && !code) return;

    window.history.replaceState(null, '', window.location.pathname);
    const message = code === 'otp_expired' || error === 'access_denied'
      ? 'Your login link has expired or was already used. Please request a new one.'
      : description?.replace(/\+/g, ' ') || 'Authentication failed. Please try again.';
    toast.error(message, { duration: 5000, action: { label: 'Login', onClick: () => router.push('/login') } });
    setTimeout(() => {
      router.push('/login');
    }, 1500);
  }, [router]);
  return null;
}
