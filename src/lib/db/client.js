import { createBrowserClient } from '@supabase/ssr';

// Variable Mapping: e -> name, t -> value, r -> options, s -> cookie (in set)

// NOTE: module id: 416983
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          if (typeof document === 'undefined') return null;

          const cookie = document.cookie.split('; ').find((entry) => entry.startsWith(`${name}=`));
          return cookie ? decodeURIComponent(cookie.split('=')[1]) : null;
        },

        set(name, value, options) {
          if (typeof document === 'undefined') return;

          let cookie = `${name}=${encodeURIComponent(value)}`;
          if (options?.maxAge) {
            cookie += `; Max-Age=${options.maxAge}`;
          } else if (options?.expires) {
            cookie += `; Expires=${options.expires.toUTCString()}`;
          }
          cookie += `; Path=${options?.path || '/'}`;
          if (options?.domain) cookie += `; Domain=${options.domain}`;
          if (options?.secure) cookie += '; Secure';
          cookie += `; SameSite=${options?.sameSite || 'Lax'}`;
          document.cookie = cookie;
        },

        remove(name, options) {
          if (typeof document === 'undefined') return;

          let cookie = `${name}=; Max-Age=-1; Path=${options?.path || '/'}`;
          if (options?.domain) cookie += `; Domain=${options.domain}`;
          document.cookie = cookie;
        },
      },
    },
  );
}
