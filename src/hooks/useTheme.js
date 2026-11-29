// Variable Mapping: e -> themeContext
import { useContext } from 'react';
import { ThemeContext } from '@/components/theme/ThemeContext'; // NOTE: module id: 914899

// NOTE: module id: 914899
export function useTheme() {
  const themeContext = useContext(ThemeContext);
  if (!themeContext) throw Error('useTheme must be used inside <ThemeProvider>');
  return themeContext;
}
