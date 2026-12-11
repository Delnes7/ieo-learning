create extension if not exists pg_cron;
select cron.schedule('ieo-prune-presence','*/5 * * * *',$job$
  select ieo_presence.prune();
  delete from cron.job_run_details where jobid in
    (select jobid from cron.job where jobname='ieo-prune-presence')
    and end_time < now()-interval '24 hours';
$job$);
