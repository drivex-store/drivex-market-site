'use client';

// Variable Mapping: e -> revealPage
import { useEffect } from 'react';
import { useAnimation } from '@/hooks/useAnimation'; // NOTE: module id: 488463

// NOTE: module id: 543860
export default function PageReady() {
  const { revealPage } = useAnimation();
  useEffect(() => {
    document.body.setAttribute('data-page-ready', 'true');
    requestAnimationFrame(() => requestAnimationFrame(() => revealPage()));
  }, [revealPage]);
  return null;
}
