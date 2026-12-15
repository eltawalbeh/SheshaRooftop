import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';

const TABLE = 'kv_store_cf64f9a2';

export const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey,
);

export async function dbGet(key: string): Promise<any | null> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('value')
    .eq('key', key)
    .maybeSingle();
  if (error) throw error;
  return data?.value ?? null;
}

export async function dbSet(key: string, value: any): Promise<void> {
  const { error } = await supabase
    .from(TABLE)
    .upsert({ key, value }, { onConflict: 'key' });
  if (error) throw error;
}
