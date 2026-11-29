import { useContext } from 'react';
import { NotificationContext } from '@/providers/NotificationContext'; // NOTE: module id: 594886

// NOTE: module id: 594886
export function useNotificationFeed() {
  return useContext(NotificationContext);
}
