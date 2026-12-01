-- Security hardening for trigger-only profile functions.
-- Keep is_admin callable by RLS policies; it runs as invoker and respects RLS.
begin;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.prevent_role_escalation() from public, anon, authenticated;

alter function public.is_admin() security invoker;
alter function public.prevent_role_escalation() security invoker;

commit;
