import { useContext } from 'react';
import { CategoryContext } from '@/providers/CategoryContext'; // NOTE: module id: 87207

// NOTE: module id: 87207
export function useCategorySlugs() {
  return useContext(CategoryContext).map((category) => category.slug);
}
