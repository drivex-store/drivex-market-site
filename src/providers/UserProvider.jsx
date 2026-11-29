'use client';

/*
 * Variable Mapping: e -> children, i -> initialUser, l -> initialProfile,
 * c -> user, d -> setUser, f -> profile, p -> setProfile, m -> loading,
 * g -> setLoading, h -> supabase, _ -> loadUser, v -> updateProfile,
 * b -> refreshProfile, y -> hasAccess, x -> isAuthenticated
 */
import { useEffect, useState } from 'react';
// UNRESOLVED: The bundled client factory's original path is absent.
import { createClient } from '@/lib/db/client'; // NOTE: module id: 416983
import { logger } from '@/lib/utils/logger'; // NOTE: module id: 943348
import { trackRetentionMilestone } from '@/lib/analytics/trackRetentionMilestone'; // NOTE: module id: 943348
import { syncAnalyticsUser } from '@/lib/analytics/syncAnalyticsUser'; // NOTE: module id: 201220
import { getAnalyticsUserProperties } from '@/lib/analytics/userProperties'; // NOTE: module id: 201220
import { UserContext } from '@/providers/UserContext'; // NOTE: module id: 201220

function trackSignInOnce(userId, method) {
  if (!userId) return;
  try {
    const key = `anm_signed_in:${userId}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch {}
  logger.user.signedIn(method);
}

// NOTE: module id: 201220
export function UserProvider({ children, initialUser = null, initialProfile = null }) {
  const [user, setUser] = useState(initialUser);
  const [profile, setProfile] = useState(initialProfile);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const loadUser = async () => {
    try {
      const { data: { user: currentUser }, error } = await supabase.auth.getUser();
      if (error || !currentUser) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      setUser(currentUser);
      const { data: currentProfile } = await supabase.from('users').select('*').eq('id', currentUser.id).single();
      if (currentProfile) {
        setProfile(currentProfile);
        syncAnalyticsUser(currentUser.id, currentProfile, currentUser);
        if (currentUser.created_at) trackRetentionMilestone(currentUser.id, currentUser.created_at);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching user data:', error);
      setLoading(false);
    }
  };

  const updateProfile = async (updates) => {
    if (!user) return { error: 'No user logged in' };
    setProfile((currentProfile) => ({ ...currentProfile, ...updates }));
    try {
      const { data, error } = await supabase
        .from('users')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', user.id)
        .select()
        .single();
      if (error) throw error;

      setProfile(data);
      logger.user.profileUpdated(Object.keys(updates || {}));
      if (updates && updates.theme_preference) logger.user.themeChanged(updates.theme_preference);
      if (window.posthog?.setPersonProperties) {
        window.posthog.setPersonProperties(getAnalyticsUserProperties(data, user));
      }
      return { data, error: null };
    } catch (error) {
      console.error('Error updating profile:', error);
      setProfile(profile);
      return { data: null, error };
    }
  };

  const refreshProfile = async () => {
    if (user) {
      try {
        const { data } = await supabase.from('users').select('*').eq('id', user.id).single();
        if (data) setProfile(data);
      } catch (error) {
        console.error('Error refreshing profile:', error);
      }
    }
  };

  useEffect(() => {
    loadUser();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN') {
        const userId = session?.user?.id;
        const provider = session?.user?.app_metadata?.provider;
        trackSignInOnce(userId, provider && provider !== 'email' ? provider : 'magic_link');
        loadUser();
      } else if (event === 'TOKEN_REFRESHED') {
        loadUser();
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setProfile(null);
        try {
          for (let index = sessionStorage.length - 1; index >= 0; index--) {
            const key = sessionStorage.key(index);
            if (key && key.startsWith('anm_signed_in:')) sessionStorage.removeItem(key);
          }
        } catch {}
        logger.user.signedOut();
        logger.reset();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase.channel(`user_profile_${user.id}`)
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'users',
        filter: `id=eq.${user.id}`,
      }, (change) => {
        setProfile(change.new);
        syncAnalyticsUser(user.id, change.new, user);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, supabase]);

  const hasAccess = !loading && (profile?.has_access || false);
  const isAuthenticated = !loading && !!user;

  return (
    <UserContext.Provider value={{
      user, profile, loading, hasAccess, isAuthenticated, updateProfile, refreshProfile,
    }}>
      {children}
    </UserContext.Provider>
  );
}
