-- studylofi: self-service account deletion (see docs/accounts_PLAN.md).
-- Neon doesn't document deleting from neon_auth, so try this on a throwaway branch first.
-- neon_auth ids are uuid; auth.user_id() returns text.

create or replace function public.delete_my_account() returns void
  language plpgsql security definer set search_path = '' as $$
declare
  uid text := auth.user_id();
begin
  if uid is null then raise exception 'not signed in'; end if;
  delete from public.desk_state  where user_id  = uid;
  delete from neon_auth.member   where "userId" = uid::uuid;  -- organizations (unused, just in case)
  delete from neon_auth.session  where "userId" = uid::uuid;
  delete from neon_auth.account  where "userId" = uid::uuid;
  delete from neon_auth."user"   where id       = uid::uuid;
end $$;

-- only signed-in users can call it, and it only ever deletes the caller
revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;
