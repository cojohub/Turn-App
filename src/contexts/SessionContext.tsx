import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import type { Session } from '@supabase/supabase-js';
import { useQuery } from '@tanstack/react-query';

import { supabase } from '@shared/lib/supabase';
import type { Database } from '@shared/types/database';

type UserProfile = Database['public']['Tables']['user_profiles']['Row'];

interface SessionContextValue {
  session: Session | null;
  profile: UserProfile | null;
  isResolvingSession: boolean;
  isResolvingProfile: boolean;
}

const SessionContext = createContext<SessionContextValue | undefined>(undefined);

async function fetchProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase.from('user_profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data;
}

export function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isResolvingSession, setIsResolvingSession] = useState(true);

  useEffect(() => {
    supabase.auth
      .getSession()
      .then(({ data }) => {
        setSession(data.session);
      })
      .catch((error) => {
        console.error('Failed to resolve session:', error);
        setSession(null);
      })
      .finally(() => {
        setIsResolvingSession(false);
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => subscription.subscription.unsubscribe();
  }, []);

  const profileQuery = useQuery({
    queryKey: ['user_profile', session?.user.id],
    queryFn: () => fetchProfile(session!.user.id),
    enabled: Boolean(session?.user.id),
  });

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      profile: profileQuery.data ?? null,
      isResolvingSession,
      isResolvingProfile: profileQuery.isLoading,
    }),
    [session, profileQuery.data, profileQuery.isLoading, isResolvingSession]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error('useSession must be used within a SessionProvider');
  return context;
}
