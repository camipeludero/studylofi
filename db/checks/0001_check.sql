-- Run after 0001. Every row should say true / the expected value.

-- table exists with row-level security on
select relname, relrowsecurity as rls_on
from pg_class where oid = 'public.desk_state'::regclass;

-- the "own row" policy, for authenticated users
select policyname, roles, cmd from pg_policies where tablename = 'desk_state';

-- only authenticated has access (no PUBLIC / anon)
select grantee, string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public' and table_name = 'desk_state'
group by grantee;

-- sign-in tables, for writing delete_my_account(): names + user-id columns
select table_name, column_name, data_type
from information_schema.columns
where table_schema = 'neon_auth' and (column_name ilike '%user%' or column_name = 'id')
order by table_name, column_name;
