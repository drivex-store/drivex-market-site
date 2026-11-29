import { useContext } from 'react';
import { ListSizeContext } from '@/providers/ListSizeContext'; // NOTE: module id: 637161

// NOTE: module id: 637161
export function useListSize() {
  return useContext(ListSizeContext);
}
