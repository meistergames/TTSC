-- Push notifications: database triggers call the edge function "notify".
-- Applied by .github/workflows/db.yml after schema.sql (needs pg_net; pg_cron for the daily reminder).
-- Safe to run again.

do $$ begin create extension if not exists pg_net; exception when others then raise notice 'pg_net not available: %', sqlerrm; end $$;

-- send one call per statement (adding 4 weekly trainings = one call), never per row
create or replace function public.notify_hook() returns trigger
language plpgsql security definer set search_path = public as $$
declare url text; secret text; rows jsonb;
begin
  select value into url from private.app_secrets where key = 'function_url';
  select value into secret from private.app_secrets where key = 'hook';
  if url is null or secret is null then return null; end if;
  -- past matches added by the fussball.de import are history, not news
  select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) into rows from new_rows r
  where tg_table_name <> 'events' or (to_jsonb(r) ->> 'date')::date >= current_date;
  if jsonb_array_length(rows) = 0 then return null; end if;
  perform net.http_post(url := url, body := jsonb_build_object('type', tg_table_name, 'rows', rows),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', secret));
  return null;
exception when others then
  raise warning 'notify_hook: %', sqlerrm;  -- a failed notification must never block saving
  return null;
end $$;

drop trigger if exists messages_notify on public.messages;
create trigger messages_notify after insert on public.messages referencing new table as new_rows for each statement execute function public.notify_hook();
drop trigger if exists events_notify on public.events;
create trigger events_notify after insert on public.events referencing new table as new_rows for each statement execute function public.notify_hook();
drop trigger if exists notes_notify on public.notes;
create trigger notes_notify after insert on public.notes referencing new table as new_rows for each statement execute function public.notify_hook();
drop trigger if exists tasks_notify on public.tasks;
create trigger tasks_notify after insert on public.tasks referencing new table as new_rows for each statement execute function public.notify_hook();

-- the score of a match is in (fussball.de import or typed in): ask everyone who has not rated yet
create or replace function public.notify_rate() returns trigger
language plpgsql security definer set search_path = public as $$
declare url text; secret text;
begin
  if old.result_us is not null or new.result_us is null or new.type <> 'match' or not public.rating_open(new.id) then return null; end if;
  select value into url from private.app_secrets where key = 'function_url';
  select value into secret from private.app_secrets where key = 'hook';
  if url is null or secret is null then return null; end if;
  perform net.http_post(url := url, body := jsonb_build_object('type', 'rate', 'rows', jsonb_build_array(to_jsonb(new))),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', secret));
  return null;
exception when others then
  raise warning 'notify_rate: %', sqlerrm;
  return null;
end $$;
drop trigger if exists events_rate on public.events;
create trigger events_rate after update of result_us on public.events for each row execute function public.notify_rate();

-- Monday morning: last week's winner of the football-IQ league, to the whole club
create or replace function public.notify_iq_week() returns void
language plpgsql security definer set search_path = public as $$
declare url text; secret text; w record;
begin
  select * into w from public.iq_board(((now() at time zone 'Europe/Berlin')::date - 7 - (extract(isodow from now() at time zone 'Europe/Berlin')::int - 1))) limit 1;
  if w is null then return; end if;
  select value into url from private.app_secrets where key = 'function_url';
  select value into secret from private.app_secrets where key = 'hook';
  if url is null or secret is null then return; end if;
  perform net.http_post(url := url, body := jsonb_build_object('type', 'iqweek', 'rows', jsonb_build_array(jsonb_build_object('name', w.name, 'points', w.points, 'player_id', w.player_id))),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', secret));
end $$;
revoke execute on function public.notify_iq_week() from public, anon, authenticated;
do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('ttsc-iq-week', '0 8 * * 1', 'select public.notify_iq_week()');  -- Monday 09:00 in Buchen (winter)
exception when others then raise notice 'pg_cron not available: %', sqlerrm; end $$;

-- daily reminder for unanswered trainings and matches in the next two days
create or replace function public.notify_reminders() returns void
language plpgsql security definer set search_path = public as $$
declare url text; secret text;
begin
  select value into url from private.app_secrets where key = 'function_url';
  select value into secret from private.app_secrets where key = 'hook';
  if url is null or secret is null then return; end if;
  perform net.http_post(url := url, body := jsonb_build_object('type', 'reminders'),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', secret));
end $$;
revoke execute on function public.notify_reminders() from public, anon, authenticated;

do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('ttsc-reminders', '0 16 * * *', 'select public.notify_reminders()');  -- 17:00 in Buchen (winter), 18:00 (summer)
exception when others then raise notice 'pg_cron not available: %', sqlerrm; end $$;
