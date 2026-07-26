import { supabase } from '@shared/lib/supabase';
import type { Database } from '@shared/types/database';

type UserRole = Database['public']['Tables']['user_profiles']['Row']['role'];

// Only one park exists in Phase 1. Resolved by slug (never hardcoded as a UUID)
// so adding more parks later doesn't require touching this auth code.
const SUPERLAND_SLUG = 'superland';

async function resolveParkId(): Promise<string> {
  const { data, error } = await supabase.from('parks').select('id').eq('slug', SUPERLAND_SLUG).single();
  if (error) throw error;
  return data.id;
}

async function upsertProfile(params: {
  userId: string;
  role: UserRole;
  displayName: string;
  testModeId?: string;
}) {
  const parkId = await resolveParkId();
  const { error } = await supabase.from('user_profiles').upsert({
    id: params.userId,
    park_id: parkId,
    role: params.role,
    display_name: params.displayName,
    worker_test_id: params.testModeId ?? null,
  });
  if (error) throw error;
}

export async function signUpVisitor(email: string, password: string, displayName: string) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  if (!data.user) throw new Error('Sign up did not return a user.');
  await upsertProfile({ userId: data.user.id, role: 'visitor', displayName });
  return data;
}

export async function signInVisitor(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

// Test-mode: any ID/password is accepted. A real (anonymous) Supabase session backs it
// so RLS/auth.uid() keeps working — only the credential CHECK is skipped. If a session
// (anonymous or not) already exists on this device, it's reused instead of minting a new
// anonymous user each time, so a worker's approved attraction permissions survive app
// restarts. Swapping in real worker/manager auth later only touches this function.
async function getOrCreateAnonymousSession() {
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session;

  const { data: signInData, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  if (!signInData.session) throw new Error('Sign in did not return a session.');
  return signInData.session;
}

export async function signInWorkerTestMode(workerId: string) {
  const session = await getOrCreateAnonymousSession();
  await upsertProfile({ userId: session.user.id, role: 'worker', displayName: workerId, testModeId: workerId });
  return session;
}

export async function signInManagerTestMode(managerId: string) {
  const session = await getOrCreateAnonymousSession();
  await upsertProfile({ userId: session.user.id, role: 'manager', displayName: managerId, testModeId: managerId });
  return session;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
