-- Lock down EXECUTE on internal database functions.
-- Applied to the live project on 2026-12-11 (migration "lock_down_function_execute").
-- New projects get this from supabase/schema.sql; run this file only on a project
-- created before that date. Safe to run more than once.
--
-- Why: Supabase's security advisor flagged SECURITY DEFINER functions that were callable
-- through the public API (/rest/v1/rpc/...).
-- - Trigger functions are never meant to be called directly.
-- - The helper functions are not needed by signed-out visitors. Signed-in users keep
--   EXECUTE, because the row level security policies and the sign-in callback use them.

begin;

revoke execute on function public.is_allowed_email(text) from public, anon;
revoke execute on function public.is_project_member(uuid) from public, anon;
revoke execute on function public.is_project_owner(uuid) from public, anon;
grant execute on function public.is_allowed_email(text) to authenticated;
grant execute on function public.is_project_member(uuid) to authenticated;
grant execute on function public.is_project_owner(uuid) to authenticated;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.handle_new_project() from public, anon, authenticated;

commit;
