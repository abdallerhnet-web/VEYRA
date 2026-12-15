\set ON_ERROR_STOP on
reset role;
insert into auth.users values ('44444444-4444-4444-4444-444444444444', '{"username":"Dave_FX"}');
insert into auth.users values ('55555555-5555-5555-5555-555555555555', '{"username":"dave_fx"}');
insert into auth.users values ('66666666-6666-6666-6666-666666666666', '{"username":"No Spaces!"}');
insert into auth.users values ('77777777-7777-7777-7777-777777777777', null);
select expect((select username from profiles where id = '44444444-4444-4444-4444-444444444444') = 'dave_fx', 'signup username is saved lowercase');
select expect((select username from profiles where id = '55555555-5555-5555-5555-555555555555') like 'trader_%', 'duplicate username falls back instead of failing');
select expect((select username from profiles where id = '66666666-6666-6666-6666-666666666666') like 'trader_%', 'invalid username falls back');
select expect((select username from profiles where id = '77777777-7777-7777-7777-777777777777') like 'trader_%', 'missing username falls back');
