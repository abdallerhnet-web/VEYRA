\set ON_ERROR_STOP on
\set carol '''33333333-3333-3333-3333-333333333333'''
\set sol '''So11111111111111111111111111111111111111112'''
reset role;
insert into auth.users values (:carol);
set role authenticated; set test.uid = :alice;
insert into trade_ideas (room_id, author_id, mint, outlook, reasoning) values (:'secret_id', :alice, :sol, 'bullish', 'private reasoning here');
select id as idea_id from trade_ideas \gset
set test.uid = :carol;
select expect((select count(*) from trade_ideas) = 0, 'outsider cannot see private room ideas');
select expect_fail(format('insert into trade_ideas (room_id, author_id, mint, outlook, reasoning) values (%L, %L, %L, ''bullish'', ''outsider posting here'')', :'secret_id', :carol, :sol), 'outsider cannot post idea');
select expect_fail(format('insert into idea_comments (idea_id, author_id, body) values (%L, %L, ''hi'')', :'idea_id', :carol), 'outsider cannot comment on private idea');
set test.uid = :bob;
select expect((select count(*) from trade_ideas) = 1, 'member sees private idea');
select expect_fail(format('insert into trade_ideas (room_id, author_id, mint, outlook, reasoning) values (%L, %L, %L, ''bullish'', ''pretending to be alice'')', :'secret_id', :alice, :sol), 'cannot post as someone else');
select expect_fail(format('insert into trade_ideas (room_id, author_id, mint, outlook, reasoning) values (%L, %L, ''not-a-mint'', ''bullish'', ''bad mint address'')', :'secret_id', :bob), 'bad mint rejected');
insert into idea_comments (idea_id, author_id, body) values (:'idea_id', :bob, 'member comment');
select expect((select count(*) from idea_comments) = 1, 'member can comment');
delete from trade_ideas where id = :'idea_id';
select expect((select count(*) from trade_ideas) = 1, 'member cannot delete another idea');
set test.uid = :carol;
select expect((select count(*) from idea_comments) = 0, 'outsider cannot read private comments');
set role anon; set test.uid = '';
select expect((select count(*) from trade_ideas) = 0, 'signed-out visitor cannot see private ideas');
set role authenticated; set test.uid = :alice;
delete from trade_ideas where id = :'idea_id';
select expect((select count(*) from idea_comments) = 0, 'owner delete removes idea and comments');
