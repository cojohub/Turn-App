import { supabase } from '@shared/lib/supabase';
import type { Database } from '@shared/types/database';

type Park = Database['public']['Tables']['parks']['Row'];

export async function fetchPark(parkId: string): Promise<Park> {
  const { data, error } = await supabase.from('parks').select('*').eq('id', parkId).single();
  if (error) throw error;
  return data;
}
