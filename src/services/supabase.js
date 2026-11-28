import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://oqcqwwbjjwtlnmyutgzo.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_Jj6mXio_95u4CFYla9XG9w_c3ssL_1K';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
