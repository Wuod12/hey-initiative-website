-- Repair/ensure the community inbox schema under a fresh migration version.
create extension if not exists pgcrypto;
create table if not exists public.community_submissions (
 id uuid primary key default gen_random_uuid(),
 submission_type text not null default 'connect' check (submission_type in ('connect','community')),
 category text not null default 'General enquiry',
 full_name text,
 email text,
 phone text,
 location text,
 details text,
 display_preference text,
 publication_permission boolean not null default false,
 consent boolean not null default true,
 attachment_path text,
 attachment_name text,
 status text not null default 'Pending' check (status in ('Pending','Approved','On Hold','Declined')),
 review_notes text,
 reviewer_id uuid references auth.users(id),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists community_submissions_created_at_idx on public.community_submissions(created_at desc);
create index if not exists community_submissions_status_idx on public.community_submissions(status);
alter table public.community_submissions enable row level security;
drop policy if exists "Coordinators read community submissions" on public.community_submissions;
drop policy if exists "Coordinators update community submissions" on public.community_submissions;
create policy "Coordinators read community submissions" on public.community_submissions for select to authenticated using ((select public.is_hey_coordinator()));
create policy "Coordinators update community submissions" on public.community_submissions for update to authenticated using ((select public.is_hey_coordinator())) with check ((select public.is_hey_coordinator()));
revoke all on public.community_submissions from anon, authenticated;
grant select, update on public.community_submissions to authenticated;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('hey-community-submissions','hey-community-submissions',false,4194304,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=4194304,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "Coordinators read community uploads" on storage.objects;
create policy "Coordinators read community uploads" on storage.objects for select to authenticated using (bucket_id='hey-community-submissions' and (select public.is_hey_coordinator()));
