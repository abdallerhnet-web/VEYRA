create extension if not exists pgcrypto with schema extensions;

alter table public.trade_ideas
  add column entry_price_usd numeric check (entry_price_usd > 0),
  add column entry_price_at timestamptz,
  add column entry_liquidity_usd numeric check (entry_liquidity_usd >= 0),
  add column entry_source text,
  add column content_hash text;

create unique index trade_ideas_author_hash_idx on public.trade_ideas (author_id, content_hash);

create table public.attestation_keys (
  id int primary key default 1 check (id = 1),
  secret text not null check (char_length(secret) >= 24)
);
alter table public.attestation_keys enable row level security;
revoke all on public.attestation_keys from anon, authenticated;

create function public.publish_idea(
  p_room uuid, p_mint text, p_outlook text, p_reasoning text,
  p_price text, p_price_at text, p_liquidity text, p_sig text
) returns uuid
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_uid uuid := auth.uid();
  v_secret text;
  v_price numeric;
  v_at timestamptz;
  v_liq numeric;
  v_hash text;
  v_id uuid;
begin
  if v_uid is null then raise exception 'sign in required'; end if;
  if not public.is_room_member(p_room) then raise exception 'not a member of this room'; end if;
  select secret into v_secret from public.attestation_keys where id = 1;
  if v_secret is null then raise exception 'price attestation is not configured'; end if;
  if p_sig is distinct from encode(hmac(p_mint || '|' || p_price || '|' || p_price_at || '|' || p_liquidity, v_secret, 'sha256'), 'hex') then
    raise exception 'price record could not be verified';
  end if;
  v_price := p_price::numeric;
  v_at := p_price_at::timestamptz;
  v_liq := nullif(p_liquidity, '')::numeric;
  if v_price <= 0 then raise exception 'invalid price'; end if;
  if abs(extract(epoch from (now() - v_at))) > 300 then raise exception 'price record is stale'; end if;
  if exists (
    select 1 from public.trade_ideas
    where author_id = v_uid and room_id = p_room and mint = p_mint and outlook = p_outlook
      and created_at > now() - interval '24 hours'
  ) then
    raise exception 'duplicate call: you already published this call in this room in the last 24 hours';
  end if;
  v_hash := encode(sha256(convert_to(p_room::text || '|' || p_mint || '|' || p_outlook || '|' || btrim(p_reasoning), 'utf8')), 'hex');
  insert into public.trade_ideas (room_id, author_id, mint, outlook, reasoning, entry_price_usd, entry_price_at, entry_liquidity_usd, entry_source, content_hash)
  values (p_room, v_uid, p_mint, p_outlook, p_reasoning, v_price, v_at, v_liq, 'coingecko-onchain', v_hash)
  returning id into v_id;
  return v_id;
end $$;

revoke execute on function public.publish_idea(uuid, text, text, text, text, text, text, text) from public, anon;
grant execute on function public.publish_idea(uuid, text, text, text, text, text, text, text) to authenticated;

revoke insert (room_id, author_id, mint, outlook, reasoning) on public.trade_ideas from authenticated;
drop policy "members share ideas" on public.trade_ideas;
drop policy "author or owner removes idea" on public.trade_ideas;
revoke delete on public.trade_ideas from authenticated;
