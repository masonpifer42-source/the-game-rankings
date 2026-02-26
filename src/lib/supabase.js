import { createClient } from '@supabase/supabase-js'

// ⚠️ REPLACE THESE with your actual values from Supabase
// Go to: supabase.com → Your Project → Project Settings → API
const SUPABASE_URL = 'https://cxxpegiaaitxqfnnnaog.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_OGd3EuCzRq63rwjtwh8iMQ_XwsoR4I6'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
