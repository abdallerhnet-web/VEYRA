\set ON_ERROR_STOP on
\set QUIET on
\set alice '''11111111-1111-1111-1111-111111111111'''
\set bob '''22222222-2222-2222-2222-222222222222'''

create function public.expect_fail(stmt text, label text) returns void language plpgsql as $$
begin
  begin execute stmt;
  exception when others then raise notice 'PASS %', label; return; end;
  raise exception 'FAIL (statement succeeded): %', label;
end $$;
create function public.expect(ok boolean, label text) returns void language plpgsql as $$
begin
  if ok is not true then raise exception 'FAIL: %', label; end if;
  raise notice 'PASS %', label;
end $$;
grant execute on function public.expect_fail(text, text), public.expect(boolean, text) to anon, authenticated;

insert into auth.users values (:alice), (:bob);
select expect((select count(*) from profiles) = 2, 'signup creates a profile');

set role authenticated; set test.uid = :alice;
insert into rooms (slug, name, owner_id) values ('open-room', 'Open Room', :alice);
insert into rooms (slug, name, owner_id, is_private) values ('secret-room', 'Secret Room', :alice, true) returning slug;
select expect((select count(*) from room_members where user_id = :alice and role = 'owner') = 2, 'creator becomes owner member');
select expect((select count(*) from room_invites) = 2, 'owner reads invite codes');
select code as secret_code from room_invites i join rooms r on r.id = i.room_id where r.slug = 'secret-room' \gset
select id as secret_id from rooms where slug = 'secret-room' \gset
select id as open_id from rooms where slug = 'open-room' \gset
select expect_fail('update rooms set member_count = 999', 'owner cannot fake member count');
delete from room_members where user_id = :alice;
select expect((select count(*) from room_members where user_id = :alice) = 2, 'owner cannot leave own room');

set test.uid = :bob;
select expect((select count(*) from rooms) = 1, 'private room hidden from non-members');
select expect((select count(*) from room_members where room_id = :'secret_id') = 0, 'private member list hidden');
select expect((select count(*) from room_invites) = 0, 'non-owner cannot read invite codes');
select expect_fail(format('insert into room_members (room_id, user_id) values (%L, %L)', :'secret_id', :bob), 'cannot join private room without invite');
select expect_fail(format('insert into room_members (room_id, user_id, role) values (%L, %L, ''owner'')', :'open_id', :bob), 'cannot self-assign owner role');
select expect_fail(format('insert into room_members (room_id, user_id) values (%L, %L)', :'open_id', :alice), 'cannot add another user');
select expect_fail(format('insert into rooms (slug, name, owner_id) values (''spoof'', ''Spoof'', %L)', :alice), 'cannot create room as someone else');
insert into room_members (room_id, user_id) values (:'open_id', :bob);
select expect((select member_count from rooms where id = :'open_id') = 2, 'join public room updates count');
delete from room_members where room_id = :'open_id' and user_id = :bob;
select expect((select member_count from rooms where id = :'open_id') = 1, 'leave updates count');
update rooms set name = 'Hacked' where id = :'open_id';
select expect((select name from rooms where id = :'open_id') = 'Open Room', 'non-owner cannot edit room');
delete from rooms where id = :'open_id';
select expect((select count(*) from rooms where id = :'open_id') = 1, 'non-owner cannot delete room');
select expect_fail(format('select rotate_invite(%L)', :'secret_id'), 'non-owner cannot reset invite');
select expect((select name from get_invite_preview(:'secret_code')) = 'Secret Room', 'invite previews private room');
select expect(join_room_by_invite(:'secret_code') = 'secret-room', 'join by invite works');
select join_room_by_invite(:'secret_code') \g /dev/null
select expect((select member_count from rooms where id = :'secret_id') = 2, 'joining twice counts once');
select expect_fail('select join_room_by_invite(''wrong'')', 'bad invite code rejected');
insert into storage.objects values ('room-images', :bob || '/a.png') \g /dev/null
select expect_fail(format('insert into storage.objects values (''room-images'', %L)', :alice || '/a.png'), 'cannot upload into another user folder');

set test.uid = :alice;
select rotate_invite(:'secret_id') \g /dev/null
select expect((select count(*) from get_invite_preview(:'secret_code')) = 0, 'reset kills old invite link');

set role anon; set test.uid = '';
select expect((select count(*) from rooms) = 1, 'signed-out visitor sees public rooms only');
select expect_fail('select join_room_by_invite(''x'')', 'signed-out visitor cannot join');
select expect_fail('select * from room_invites', 'signed-out visitor cannot read invites');
