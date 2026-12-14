create table public.trade_ideas (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  mint text not null check (mint ~ '^[1-9A-HJ-NP-Za-km-z]{32,44}$'),
  outlook text not null check (outlook in ('bullish', 'bearish')),
  reasoning text not null check (char_length(btrim(reasoning)) between 10 and 1000),
  created_at timestamptz not null default now()
);
create index trade_ideas_room_idx on public.trade_ideas (room_id, created_at desc);
create index trade_ideas_recent_idx on public.trade_ideas (created_at desc);

create table public.idea_comments (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid not null references public.trade_ideas (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index idea_comments_idea_idx on public.idea_comments (idea_id, created_at);

alter table public.trade_ideas enable row level security;
alter table public.idea_comments enable row level security;

revoke all on public.trade_ideas, public.idea_comments from anon, authenticated;
grant select on public.trade_ideas, public.idea_comments to anon, authenticated;
grant insert (room_id, author_id, mint, outlook, reasoning) on public.trade_ideas to authenticated;
grant insert (idea_id, author_id, body) on public.idea_comments to authenticated;
grant delete on public.trade_ideas, public.idea_comments to authenticated;

create policy "see ideas in visible rooms" on public.trade_ideas for select
  using (
    public.is_room_member(room_id)
    or exists (select 1 from public.rooms r where r.id = room_id and not r.is_private)
  );
create policy "members share ideas" on public.trade_ideas for insert
  with check (author_id = auth.uid() and public.is_room_member(room_id));
create policy "author or owner removes idea" on public.trade_ideas for delete
  using (
    author_id = auth.uid()
    or exists (select 1 from public.rooms r where r.id = room_id and r.owner_id = auth.uid())
  );

create policy "see comments on visible ideas" on public.idea_comments for select
  using (exists (select 1 from public.trade_ideas i where i.id = idea_id));
create policy "members comment" on public.idea_comments for insert
  with check (
    author_id = auth.uid()
    and exists (select 1 from public.trade_ideas i where i.id = idea_id and public.is_room_member(i.room_id))
  );
create policy "author or owner removes comment" on public.idea_comments for delete
  using (
    author_id = auth.uid()
    or exists (
      select 1 from public.trade_ideas i join public.rooms r on r.id = i.room_id
      where i.id = idea_id and r.owner_id = auth.uid()
    )
  );
