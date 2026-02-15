-- Extend upload contract and harden anonymous/admin access boundaries.

alter table public.uploads
  add column if not exists client_upload_id text,
  add column if not exists capture_meta jsonb not null default '{}'::jsonb,
  add column if not exists failure_reason text,
  add column if not exists uploaded_at timestamp with time zone,
  add column if not exists completion_token uuid not null default gen_random_uuid();

create unique index if not exists uploads_client_upload_id_key
  on public.uploads (client_upload_id)
  where client_upload_id is not null;

create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin', 'viewer')),
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  is_active boolean not null default true,
  published_at timestamp with time zone,
  created_by uuid references auth.users(id),
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

create table if not exists public.app_config (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  description text,
  updated_by uuid references auth.users(id),
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

create table if not exists public.upload_events (
  id bigserial primary key,
  upload_id uuid not null references public.uploads(id) on delete cascade,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone not null default now()
);

alter table public.admin_profiles enable row level security;
alter table public.announcements enable row level security;
alter table public.app_config enable row level security;
alter table public.upload_events enable row level security;

create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists update_admin_profiles_updated_at on public.admin_profiles;
create trigger update_admin_profiles_updated_at
before update on public.admin_profiles
for each row
execute function public.update_updated_at_column();

drop trigger if exists update_announcements_updated_at on public.announcements;
create trigger update_announcements_updated_at
before update on public.announcements
for each row
execute function public.update_updated_at_column();

drop trigger if exists update_app_config_updated_at on public.app_config;
create trigger update_app_config_updated_at
before update on public.app_config
for each row
execute function public.update_updated_at_column();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles p
    where p.user_id = auth.uid()
      and p.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "Anyone can create uploads" on public.uploads;
drop policy if exists "Anyone can view uploads by receipt number" on public.uploads;
drop policy if exists "Anyone can update uploads" on public.uploads;

create policy "Anon can insert pending uploads"
on public.uploads
for insert
to anon, authenticated
with check (
  status in ('pending', 'uploading')
  and uploaded_at is null
);

create policy "Admin can read uploads"
on public.uploads
for select
to authenticated
using (public.is_admin());

create policy "Admin can update uploads"
on public.uploads
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Anyone can upload id photos" on storage.objects;
drop policy if exists "Anyone can view id photos" on storage.objects;

create policy "Anon can upload id photos"
on storage.objects
for insert
to anon, authenticated
with check (
  bucket_id = 'id-photos'
  and (storage.foldername(name))[1] ~ '^[0-9a-fA-F-]{36}$'
);

create policy "Admin can read id photos"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'id-photos'
  and public.is_admin()
);

create policy "Admin can update id photos"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'id-photos'
  and public.is_admin()
)
with check (
  bucket_id = 'id-photos'
  and public.is_admin()
);

create policy "Admin can delete id photos"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'id-photos'
  and public.is_admin()
);

create policy "Users can read own admin profile"
on public.admin_profiles
for select
to authenticated
using (auth.uid() = user_id);

create policy "Admins can manage admin profiles"
on public.admin_profiles
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Public can read active announcements"
on public.announcements
for select
to anon, authenticated
using (is_active = true and (published_at is null or published_at <= now()));

create policy "Admins can manage announcements"
on public.announcements
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Public can read app config"
on public.app_config
for select
to anon, authenticated
using (true);

create policy "Admins can manage app config"
on public.app_config
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy "Admins can read upload events"
on public.upload_events
for select
to authenticated
using (public.is_admin());

insert into public.app_config (key, value, description)
values
  (
    'privacy_policy',
    jsonb_build_object(
      'title', '개인정보 처리방침',
      'url', 'https://example.com/privacy',
      'summary', '전송 완료 후 기기 내 임시 이미지를 삭제합니다.'
    ),
    'Mobile settings screen privacy policy data source'
  ),
  (
    'version_policy',
    jsonb_build_object(
      'minimumVersion', '1.0.0',
      'forceUpdate', false,
      'latestVersion', '1.0.0'
    ),
    'App version policy managed by admins'
  )
on conflict (key) do nothing;

create or replace function public.create_upload_submission(
  p_file_name text,
  p_file_size bigint,
  p_client_upload_id text default null,
  p_capture_meta jsonb default '{}'::jsonb
)
returns table(
  upload_id uuid,
  receipt_number text,
  object_path text,
  completion_token uuid
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_upload public.uploads;
  v_object_path text;
begin
  if coalesce(p_file_size, 0) <= 0 then
    raise exception 'File size must be positive.';
  end if;

  insert into public.uploads (
    file_name,
    file_size,
    status,
    client_upload_id,
    capture_meta
  )
  values (
    nullif(trim(p_file_name), ''),
    p_file_size,
    'uploading',
    nullif(trim(p_client_upload_id), ''),
    coalesce(p_capture_meta, '{}'::jsonb)
  )
  returning * into v_upload;

  v_object_path := v_upload.id::text || '/original.jpg';

  update public.uploads
  set file_url = v_object_path
  where id = v_upload.id;

  insert into public.upload_events (upload_id, event_type, payload)
  values (
    v_upload.id,
    'created',
    jsonb_build_object(
      'fileName', v_upload.file_name,
      'fileSize', v_upload.file_size,
      'clientUploadId', v_upload.client_upload_id
    )
  );

  return query
    select v_upload.id, v_upload.receipt_number, v_object_path, v_upload.completion_token;
end;
$$;

revoke all on function public.create_upload_submission(text, bigint, text, jsonb) from public;
grant execute on function public.create_upload_submission(text, bigint, text, jsonb) to anon, authenticated;

create or replace function public.finalize_upload_submission(
  p_upload_id uuid,
  p_completion_token uuid,
  p_success boolean,
  p_object_path text default null,
  p_failure_reason text default null
)
returns table(
  receipt_number text,
  status text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_upload public.uploads;
  v_status text;
begin
  v_status := case when p_success then 'completed' else 'failed' end;

  update public.uploads
  set
    status = v_status,
    file_url = coalesce(nullif(trim(p_object_path), ''), file_url),
    failure_reason = case
      when p_success then null
      else coalesce(nullif(trim(p_failure_reason), ''), 'UPLOAD_FAILED')
    end,
    uploaded_at = case
      when p_success then now()
      else uploaded_at
    end
  where id = p_upload_id
    and completion_token = p_completion_token
  returning * into v_upload;

  if not found then
    raise exception 'Invalid upload completion token.';
  end if;

  insert into public.upload_events (upload_id, event_type, payload)
  values (
    v_upload.id,
    case when p_success then 'completed' else 'failed' end,
    jsonb_build_object(
      'fileUrl', v_upload.file_url,
      'failureReason', v_upload.failure_reason
    )
  );

  return query
    select v_upload.receipt_number, v_upload.status;
end;
$$;

revoke all on function public.finalize_upload_submission(uuid, uuid, boolean, text, text) from public;
grant execute on function public.finalize_upload_submission(uuid, uuid, boolean, text, text) to anon, authenticated;

create or replace function public.list_uploads_admin(
  p_query text default null,
  p_status text default null,
  p_limit integer default 50,
  p_offset integer default 0
)
returns table(
  id uuid,
  receipt_number text,
  status text,
  file_name text,
  file_size bigint,
  file_url text,
  client_upload_id text,
  failure_reason text,
  created_at timestamp with time zone,
  uploaded_at timestamp with time zone,
  updated_at timestamp with time zone
)
language sql
security definer
set search_path = public
as $$
  select
    u.id,
    u.receipt_number,
    u.status,
    u.file_name,
    u.file_size,
    u.file_url,
    u.client_upload_id,
    u.failure_reason,
    u.created_at,
    u.uploaded_at,
    u.updated_at
  from public.uploads u
  where public.is_admin()
    and (p_status is null or u.status = p_status)
    and (
      p_query is null
      or u.receipt_number ilike '%' || p_query || '%'
      or coalesce(u.file_name, '') ilike '%' || p_query || '%'
      or coalesce(u.client_upload_id, '') ilike '%' || p_query || '%'
    )
  order by u.created_at desc
  limit greatest(coalesce(p_limit, 50), 1)
  offset greatest(coalesce(p_offset, 0), 0);
$$;

revoke all on function public.list_uploads_admin(text, text, integer, integer) from public;
grant execute on function public.list_uploads_admin(text, text, integer, integer) to authenticated;

create or replace function public.update_upload_status_admin(
  p_upload_id uuid,
  p_status text,
  p_failure_reason text default null
)
returns public.uploads
language plpgsql
security definer
set search_path = public
as $$
declare
  v_upload public.uploads;
begin
  if not public.is_admin() then
    raise exception 'Admin role required.';
  end if;

  if p_status not in ('pending', 'uploading', 'completed', 'failed') then
    raise exception 'Invalid upload status %', p_status;
  end if;

  update public.uploads
  set
    status = p_status,
    failure_reason = case
      when p_status = 'failed' then coalesce(nullif(trim(p_failure_reason), ''), failure_reason)
      else null
    end,
    uploaded_at = case
      when p_status = 'completed' and uploaded_at is null then now()
      else uploaded_at
    end
  where id = p_upload_id
  returning * into v_upload;

  if not found then
    raise exception 'Upload % not found.', p_upload_id;
  end if;

  insert into public.upload_events (upload_id, event_type, payload)
  values (
    v_upload.id,
    'admin_status_update',
    jsonb_build_object(
      'status', p_status,
      'failureReason', p_failure_reason,
      'updatedBy', auth.uid()
    )
  );

  return v_upload;
end;
$$;

revoke all on function public.update_upload_status_admin(uuid, text, text) from public;
grant execute on function public.update_upload_status_admin(uuid, text, text) to authenticated;
