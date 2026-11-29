'use client';

// Variable Mapping: e -> value, r -> children
import { CategoryContext } from '@/providers/CategoryContext'; // NOTE: module id: 87207

// NOTE: module id: 87207
export function CategoryProvider({ value, children }) {
  return <CategoryContext.Provider value={value || []}>{children}</CategoryContext.Provider>;
}
