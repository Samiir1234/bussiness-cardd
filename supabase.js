import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://coxcuqqxpywaaigaaztt.supabase.co';
const supabaseAnonKey = 'sb_publishable_dEkgxU-IeO67IP0AdWPHwg_wK8NBw-o';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
