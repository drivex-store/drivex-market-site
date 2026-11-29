// Variable Mapping: u -> UserContext
import { createContext } from 'react';

// NOTE: module id: 201220
export const UserContext = createContext({
  user: null,
  profile: null,
  loading: true,
  hasAccess: false,
  isAuthenticated: false,
  updateProfile: async () => {},
  refreshProfile: async () => {},
});
