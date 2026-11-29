'use client';

// Variable Mapping: e -> value, r -> children
import { NotificationContext } from '@/providers/NotificationContext'; // NOTE: module id: 594886

// NOTE: module id: 594886
export function NotificationProvider({ value, children }) {
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}
