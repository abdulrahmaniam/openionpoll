import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cgjzhgwobvjkgzlktjvo.supabase.co';
const supabaseAnonKey = 'sb_publishable_rGkxPet2FY6RkLlO6_yAxw_7_Bd7tIT';


export const supabase = createClient(supabaseUrl, supabaseAnonKey);