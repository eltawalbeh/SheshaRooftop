import { createClient } from '@supabase/supabase-js';

export const projectUrl = 'https://dasakxixhajbuaiunsrp.supabase.co';
const publishableKey = 'sb_publishable_ktwWJYfMkEnaL3scMRaPBQ_jUE9hxwr';
const TABLE = 'kv_store_cf64f9a2';

export const supabase = createClient(projectUrl, publishableKey);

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
