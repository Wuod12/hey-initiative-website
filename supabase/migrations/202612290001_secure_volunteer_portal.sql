-- HEY! Initiative volunteer portal security hardening
-- Run after the initial volunteer tables have been created.

create or replace function public.is_hey_coordinator()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.coordinator_profiles cp
    where cp.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_hey_coordinator() from public;
grant execute on function public.is_hey_coordinator() to authenticated;

-- Remove earlier policies so this migration is repeatable.
drop policy if exists "Coordinators can view own profile" on public.coordinator_profiles;
drop policy if exists "Coordinators can view applications" on public.volunteer_applications;
drop policy if exists "Coordinators can update applications" on public.volunteer_applications;
drop policy if exists "Coordinators can view status history" on public.application_status_history;
drop policy if exists "Coordinators can add status history" on public.application_status_history;

create policy "Coordinator reads own profile"
on public.coordinator_profiles for select to authenticated
using (user_id = (select auth.uid()));

create policy "Coordinators read applications"
on public.volunteer_applications for select to authenticated
using ((select public.is_hey_coordinator()));

create policy "Coordinators update applications"
on public.volunteer_applications for update to authenticated
using ((select public.is_hey_coordinator()))
with check ((select public.is_hey_coordinator()));

create policy "Coordinators read status history"
on public.application_status_history for select to authenticated
using ((select public.is_hey_coordinator()));

create policy "Coordinators insert status history"
on public.application_status_history for insert to authenticated
with check (
  (select public.is_hey_coordinator())
  and changed_by = (select auth.uid())
);

-- Restrict table privileges as well as row access.
revoke all on public.coordinator_profiles from anon, authenticated;
grant select on public.coordinator_profiles to authenticated;
revoke all on public.volunteer_applications from anon, authenticated;
grant select, update on public.volunteer_applications to authenticated;
revoke all on public.application_status_history from anon, authenticated;
grant select, insert on public.application_status_history to authenticated;

create index if not exists volunteer_applications_created_at_idx
on public.volunteer_applications (created_at desc);
create index if not exists volunteer_applications_status_idx
on public.volunteer_applications (status);
create index if not exists application_status_history_application_id_idx
on public.application_status_history (application_id, created_at desc);
