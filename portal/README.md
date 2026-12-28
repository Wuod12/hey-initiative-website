# HEY! Initiative — Private Volunteer Portal

The portal is a private coordinator interface. It is not public registration. Public applications are accepted by a Netlify Function and written to Supabase using a server-side service-role key.

## Required configuration

1. In Netlify site environment variables, set:
   - `SUPABASE_URL`: the Supabase project URL.
   - `SUPABASE_SERVICE_ROLE_KEY`: the service-role key. Keep this server-side only; never commit it or paste it into browser code.
   - Optional `SITE_ORIGIN`: `https://hey-initiative-ke.netlify.app`.
2. In `portal/index.html`, replace `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY` with the project URL and public publishable/anon key. These are browser-visible public values; never use the service-role key here.
3. Run `supabase/migrations/202612290001_secure_volunteer_portal.sql` in the Supabase SQL Editor after the initial tables exist.
4. Create coordinator users in Supabase Authentication. Then, as the project owner, add each approved user's UUID and name to `public.coordinator_profiles`. Do not make coordinator sign-up public.
5. Deploy from the connected GitHub repository and test the function at `/.netlify/functions/volunteer-intake`.

## Public volunteer form integration

The existing `volunteer.html` currently posts to Netlify Forms. To write applications to Supabase, its form should be changed to submit JSON to `/.netlify/functions/volunteer-intake` with these field names: `full_name`, `email`, `phone`, `county_town`, `preferred_roles` (array), `availability`, `skills`, `motivation`, `confirmed_18_plus`, `privacy_consent`, `safeguarding_acknowledged`, and optional honeypot `website`. Keep the existing Netlify form as a fallback until the new endpoint is tested end-to-end.

## Security notes

- The service-role key bypasses RLS and must exist only in Netlify environment variables.
- The browser uses only the public anon/publishable key; RLS is the security boundary.
- Only users with a matching coordinator profile can read/update application records.
- No public read access exists. Public intake is mediated by the server function.
- Restrict coordinator account creation to the project owner.
- This starter does not yet provide rate limiting or automated email notifications; add those before high-volume public launch.
