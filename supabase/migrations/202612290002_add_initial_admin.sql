-- Add the first authorised HEY! Initiative administrator.
-- This migration is applied through the existing Supabase GitHub Actions workflow.
insert into public.coordinator_profiles (user_id, full_name, role)
values (
  '33d3615f-ae56-418f-99d9-d71080ab3331'::uuid,
  'HEY! Initiative Administrator',
  'admin'
)
on conflict (user_id) do update
set full_name = excluded.full_name,
    role = excluded.role;
