// Server-only Supabase client — uses the SERVICE ROLE key.
//
// SECURITY: This module must NEVER be imported into a client component.
// The service-role key bypasses Row Level Security and can read the private
// reporter_contact column. It exists only in server code (API routes).
// `import 'server-only'` makes the build fail if this is bundled for the browser.

import 'server-only';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  // eslint-disable-next-line no-console
  console.warn(
    '[supabaseAdmin] NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set. ' +
      'Admin and POST routes will not work until these are configured.'
  );
}

export const supabaseAdmin = createClient(
  supabaseUrl ?? '',
  serviceRoleKey ?? '',
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);
