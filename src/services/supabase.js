import { createClient } from '@supabase/supabase-js';

let rawUrl = import.meta.env.VITE_SUPABASE_URL || 'https://oqcqwwbjjwtlnmyutgzo.supabase.co';
let supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_Jj6mXio_95u4CFYla9XG9w_c3ssL_1K';

// Sanear URL para remover sufijos accidentales como /rest/v1 o barras finales
const supabaseUrl = rawUrl.trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/auth\/v1\/?$/i, '').replace(/\/+$/, '');

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
