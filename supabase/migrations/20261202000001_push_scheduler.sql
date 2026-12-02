-- Web push: extensions + scheduler for send-scheduled-notifications.
--
-- The edge function expects the caller to present x-cron-secret matching the
-- CRON_SECRET project secret; pg_cron fires every minute and pg_net posts to it.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Re-create the schedule idempotently (unschedule is a no-op when absent).
select cron.unschedule(jobid)
from cron.job
where jobname = 'send-scheduled-notifications';

select cron.schedule(
  'send-scheduled-notifications',
  '* * * * *',
  $cmd$select net.http_post(
    url := 'https://kdskhwtqtrwqvdexcjeh.supabase.co/functions/v1/send-scheduled-notifications',
    headers := jsonb_build_object(
      'x-cron-secret', 'ff4d1e39890d5385839d29533252fadfedca23fe9ecbb58ade135a22fa54b1cc',
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 20000
  ) as request_id;$cmd$
);
