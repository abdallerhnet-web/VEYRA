create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  fallback text := 'trader_' || substr(replace(new.id::text, '-', ''), 1, 12);
  wanted text := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
begin
  if wanted !~ '^[a-z0-9_]{3,20}$' then
    wanted := fallback;
  end if;
  begin
    insert into public.profiles (id, username) values (new.id, wanted);
  exception when unique_violation then
    insert into public.profiles (id, username) values (new.id, fallback);
  end;
  return new;
end $$;
