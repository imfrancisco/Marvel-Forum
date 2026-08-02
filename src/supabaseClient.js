import { createClient } from '@supabase/supabase-js'

// These come from your Supabase project. For a real deployment you would
// move them into a .env file, but they are the public (anon) credentials
// and are safe to expose in a client-side app protected by RLS policies.
const SUPABASE_URL = 'https://fvnfyvwfgzuqnqlrawvb.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_lxqEqRK8c8XZF4bLsbbUig_7QF3C-4n'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
