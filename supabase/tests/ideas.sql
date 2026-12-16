\set ON_ERROR_STOP on
\set carol '''33333333-3333-3333-3333-333333333333'''
\set sol '''So11111111111111111111111111111111111111112'''
reset role;
insert into auth.users values (:carol);
insert into public.attestation_keys (id, secret) values (1, 'test-secret-test-secret-test-secret');
select expect(encode(extensions.hmac('M|1.5|2026-01-01T00:00:00.000Z|250000', 'test-secret-test-secret-test-secret', 'sha256'), 'hex') = '156602827d18aeae92025a4623ea16b783f2f1b1bfbbc7c74998d95e35335b24', 'database HMAC matches the app signature');
create function public.test_publish(p_room uuid, p_mint text, p_outlook text, p_reasoning text, p_price text default '1.5', p_age int default 0, p_sig text default null)
returns uuid language plpgsql as $$
declare
  v_at text := to_char((now() - make_interval(secs => p_age)) at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
  v_sig text := coalesce(p_sig, encode(extensions.hmac(p_mint || '|' || p_price || '|' || v_at || '|250000', 'test-secret-test-secret-test-secret', 'sha256'), 'hex'));
begin
  return public.publish_idea(p_room, p_mint, p_outlook, p_reasoning, p_price, v_at, '250000', v_sig);
end $$;
grant execute on function public.test_publish(uuid, text, text, text, text, int, text) to anon, authenticated;

set role authenticated; set test.uid = :alice;
select public.test_publish(:'secret_id', :sol, 'bullish', 'private reasoning here') as idea_id \gset
select id as idea_id from trade_ideas \gset
select expect((select entry_price_usd from trade_ideas) = 1.5, 'entry price is recorded');
select expect((select content_hash from trade_ideas) ~ '^[0-9a-f]{64}$', 'content hash is recorded');
select expect((select entry_source from trade_ideas) = 'coingecko-onchain', 'price source is recorded');
select expect_fail(format('insert into trade_ideas (room_id, author_id, mint, outlook, reasoning) values (%L, %L, %L, ''bullish'', ''direct insert attempt'')', :'secret_id', :alice, :sol), 'cannot insert an idea directly with a made-up price');
select expect_fail(format('select public.publish_idea(%L, %L, ''bullish'', ''tampered price here'', ''9.9'', to_char(now() at time zone ''utc'', ''YYYY-MM-DD"T"HH24:MI:SS"Z"''), ''250000'', ''deadbeef'')', :'open_id', :sol), 'forged price signature is rejected');
select expect_fail(format('select public.test_publish(%L, %L, ''bearish'', ''price record too old'', ''1.5'', 600)', :'open_id', :sol), 'stale price record is rejected');
select expect_fail(format('select public.test_publish(%L, %L, ''bullish'', ''same call again here'')', :'secret_id', :sol), 'duplicate call within 24 hours is rejected');
select public.test_publish(:'secret_id', :sol, 'bearish', 'opposite call is allowed');
select expect((select count(*) from trade_ideas) = 2, 'opposite outlook is a separate call');
select expect_fail('update trade_ideas set entry_price_usd = 99', 'author cannot edit the entry price');
select expect_fail('update trade_ideas set reasoning = ''rewritten after the fact''', 'author cannot rewrite a published call');
select expect_fail(format('delete from trade_ideas where id = %L', :'idea_id'), 'author cannot delete a published call');

set test.uid = :carol;
select expect((select count(*) from trade_ideas) = 0, 'outsider cannot see private room ideas');
select expect_fail(format('select public.test_publish(%L, %L, ''bullish'', ''outsider posting here'')', :'secret_id', :sol), 'outsider cannot publish a call');
select expect_fail(format('insert into idea_comments (idea_id, author_id, body) values (%L, %L, ''hi'')', :'idea_id', :carol), 'outsider cannot comment on private idea');
set test.uid = :bob;
select expect((select count(*) from trade_ideas) = 2, 'member sees private ideas');
select expect_fail(format('select public.test_publish(%L, ''not-a-mint'', ''bullish'', ''bad mint address'')', :'secret_id'), 'bad mint rejected');
insert into idea_comments (idea_id, author_id, body) values (:'idea_id', :bob, 'member comment');
select expect((select count(*) from idea_comments) = 1, 'member can comment');
select expect_fail(format('delete from trade_ideas where id = %L', :'idea_id'), 'member cannot delete another call');
set test.uid = :carol;
select expect((select count(*) from idea_comments) = 0, 'outsider cannot read private comments');
set role anon; set test.uid = '';
select expect((select count(*) from trade_ideas) = 0, 'signed-out visitor cannot see private ideas');
select expect_fail('select * from public.attestation_keys', 'nobody can read the signing key');
set role authenticated; set test.uid = :alice;
select expect_fail('select * from public.attestation_keys', 'members cannot read the signing key');
select expect((select count(*) from trade_ideas) = 2, 'room owner cannot delete published calls either');
