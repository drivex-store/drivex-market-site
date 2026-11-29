// Variable Mapping: e -> userContext
import { useContext } from 'react';
import { UserContext } from '@/providers/UserContext'; // NOTE: module id: 201220

// NOTE: module id: 201220
export function useUser() {
  const userContext = useContext(UserContext);
  if (userContext === undefined) throw Error('useUser must be used within a UserProvider');
  return userContext;
}
