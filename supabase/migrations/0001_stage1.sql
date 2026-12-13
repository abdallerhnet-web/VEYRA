-- VEYRA Stage 1: profiles, rooms, memberships, invite links.
-- Run once in the Supabase SQL editor on a new project.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  created_at timestamptz not null default now()
);

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  name text not null check (char_length(btrim(name)) between 3 and 50),
  description text not null default '' check (char_length(description) <= 500),
  image_path text,
  is_private boolean not null default false,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  member_count integer not null default 0,
  created_at timestamptz not null default now()
);
create index rooms_popular_idx on public.rooms (member_count desc, created_at desc);

create table public.room_members (
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);
create index room_members_user_idx on public.room_members (user_id);

-- Invite codes live apart from rooms so only the owner can read them.
create table public.room_invites (
  room_id uuid primary key references public.rooms (id) on delete cascade,
  code text not null unique default replace(gen_random_uuid()::text, '-', '')
);

-- ---------- triggers ----------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username)
  values (new.id, 'trader_' || substr(replace(new.id::text, '-', ''), 1, 12));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create function public.handle_new_room() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.room_members (room_id, user_id, role)
  values (new.id, new.owner_id, 'owner');
  insert into public.room_invites (room_id) values (new.id);
  return new;
end $$;
create trigger on_room_created after insert on public.rooms
for each row execute function public.handle_new_room();

create function public.sync_member_count() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    update public.rooms set member_count = member_count + 1 where id = new.room_id;
  else
    update public.rooms set member_count = member_count - 1 where id = old.room_id;
  end if;
  return null;
end $$;
create trigger on_membership_change after insert or delete on public.room_members
for each row execute function public.sync_member_count();

-- ---------- helpers ----------
-- security definer avoids recursive RLS between rooms and room_members.
create function public.is_room_member(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.room_members
    where room_id = target and user_id = auth.uid()
  );
$$;

-- ---------- row level security ----------
alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.room_invites enable row level security;

-- Explicit grants: do not rely on project defaults.
revoke all on public.profiles, public.rooms, public.room_members, public.room_invites
  from anon, authenticated;
grant select on public.profiles, public.rooms, public.room_members to anon, authenticated;
grant select on public.room_invites to authenticated;
grant update (username) on public.profiles to authenticated;
grant insert (slug, name, description, image_path, is_private, owner_id) on public.rooms to authenticated;
grant update (name, description, image_path, is_private) on public.rooms to authenticated;
grant delete on public.rooms to authenticated;
grant insert (room_id, user_id) on public.room_members to authenticated;
grant delete on public.room_members to authenticated;

create policy "profiles are public" on public.profiles for select using (true);
create policy "edit own profile" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

create policy "see public or joined rooms" on public.rooms for select
  using (not is_private or owner_id = auth.uid() or public.is_room_member(id));
create policy "create own room" on public.rooms for insert
  with check (owner_id = auth.uid());
create policy "owner updates room" on public.rooms for update
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "owner deletes room" on public.rooms for delete
  using (owner_id = auth.uid());

create policy "see members of visible rooms" on public.room_members for select
  using (
    public.is_room_member(room_id)
    or exists (select 1 from public.rooms r where r.id = room_id and not r.is_private)
  );
create policy "join public room" on public.room_members for insert
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.rooms r where r.id = room_id and not r.is_private)
  );
create policy "leave room" on public.room_members for delete
  using (user_id = auth.uid() and role <> 'owner');

create policy "owner reads invite" on public.room_invites for select
  using (exists (select 1 from public.rooms r where r.id = room_id and r.owner_id = auth.uid()));

-- ---------- invite functions ----------
create function public.get_invite_preview(invite_code text)
returns table (slug text, name text, description text, image_path text, member_count integer)
language sql stable security definer set search_path = '' as $$
  select r.slug, r.name, r.description, r.image_path, r.member_count
  from public.room_invites i join public.rooms r on r.id = i.room_id
  where i.code = invite_code;
$$;

create function public.join_room_by_invite(invite_code text) returns text
language plpgsql security definer set search_path = '' as $$
declare target_id uuid; target_slug text;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  select r.id, r.slug into target_id, target_slug
  from public.room_invites i join public.rooms r on r.id = i.room_id
  where i.code = invite_code;
  if target_id is null then raise exception 'Invalid invite link'; end if;
  insert into public.room_members (room_id, user_id) values (target_id, auth.uid())
  on conflict do nothing;
  return target_slug;
end $$;

create function public.rotate_invite(target uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.rooms where id = target and owner_id = auth.uid()) then
    raise exception 'Only the owner can reset the invite link';
  end if;
  update public.room_invites set code = replace(gen_random_uuid()::text, '-', '')
  where room_id = target;
end $$;

revoke execute on function
  public.handle_new_user(), public.handle_new_room(), public.sync_member_count(),
  public.is_room_member(uuid), public.get_invite_preview(text),
  public.join_room_by_invite(text), public.rotate_invite(uuid)
  from public, anon, authenticated;
grant execute on function public.is_room_member(uuid), public.get_invite_preview(text) to anon, authenticated;
grant execute on function public.join_room_by_invite(text), public.rotate_invite(uuid) to authenticated;

-- ---------- room images ----------
-- Public bucket: anyone holding an image URL can view it, including private room images.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('room-images', 'room-images', true, 2097152, array['image/png', 'image/jpeg', 'image/webp']);

create policy "upload own room image" on storage.objects for insert to authenticated
  with check (bucket_id = 'room-images' and (storage.foldername(name))[1] = auth.uid()::text);
