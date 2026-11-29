'use client';

// Variable Mapping: e -> value, r -> children
import { ListSizeContext } from '@/providers/ListSizeContext'; // NOTE: module id: 637161

// NOTE: module id: 637161
export function ListSizeProvider({ value, children }) {
  return <ListSizeContext.Provider value={value}>{children}</ListSizeContext.Provider>;
}
