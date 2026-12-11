-- One transition per account, independent of tab count and heartbeat frequency.
create table ieo_presence.changes (
  student_id uuid not null references auth.users(id) on delete cascade,
  changed_at timestamptz not null,
  online boolean not null,
  estimated boolean not null default false,
  primary key (student_id, changed_at)
);
alter table ieo_presence.changes enable row level security;
revoke all on ieo_presence.changes from public, anon, authenticated;
grant select on ieo_presence.changes to authenticated;
create policy history_for_linked_teacher on ieo_presence.changes for select to authenticated
  using (student_id in (select link.student_id from public.ieo_teacher_students link
                        where link.teacher_id = (select auth.uid())));

-- Caller serializes changes per student. Resolve a silent disconnect before
-- overwriting the previous heartbeat, even when a tab returns after days.
create function ieo_presence.expire(sid uuid, stamp timestamptz)
returns void language sql security invoker set search_path = '' as $$
  insert into ieo_presence.changes(student_id,changed_at,online,estimated)
  select sid, deadline, false, true
  from (select max(seen_at) + interval '55 seconds' as deadline
        from ieo_presence.pages where student_id=sid and visible) p
  where deadline <= stamp and
    (select online from ieo_presence.changes where student_id=sid order by changed_at desc limit 1);
$$;
revoke all on function ieo_presence.expire(uuid,timestamptz) from public, anon, authenticated;

create or replace function ieo_presence.report(p_page uuid, p_revision bigint, p_visible boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  student uuid := auth.uid();
  stamp timestamptz;
  active boolean;
begin
  if not exists (select 1 from public.ieo_teacher_students where student_id=student) then
    raise insufficient_privilege using message = 'Linked student required';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(student::text, 614));
  stamp := clock_timestamp();
  if exists (select 1 from ieo_presence.pages where student_id=student
             and page_id=p_page and revision>=p_revision) then return; end if;
  perform ieo_presence.expire(student,stamp);
  insert into ieo_presence.pages(student_id,page_id,revision,visible,seen_at)
    values(student,p_page,p_revision,p_visible,stamp)
    on conflict(student_id,page_id) do update
    set revision=excluded.revision,visible=excluded.visible,seen_at=excluded.seen_at;
  select exists(select 1 from ieo_presence.pages where student_id=student
    and visible and seen_at > stamp - interval '55 seconds') into active;
  if active is distinct from (select online from ieo_presence.changes
      where student_id=student order by changed_at desc limit 1) then
    insert into ieo_presence.changes(student_id,changed_at,online)
      values(student,stamp,active)
      on conflict(student_id,changed_at) do update set online=excluded.online,estimated=false;
  end if;
  if p_visible then
    delete from ieo_presence.pages where student_id=student and page_id<>p_page
      and seen_at < stamp - interval '2 minutes';
  end if;
end;
$$;

-- Include an expired lease immediately, without waiting for a new heartbeat
-- or a scheduled job. The server clips both endpoints, including overnight spans.
create function public.ieo_presence_history(p_student uuid)
returns table(started_at timestamptz,ended_at timestamptz,online boolean,
              estimated_start boolean,estimated_end boolean,clipped boolean)
language sql stable security invoker set search_path = '' as $$
  with transitions as (
    select c.changed_at,c.online,c.estimated from ieo_presence.changes c where c.student_id=p_student
  ), effective as (
    select * from transitions
    union all
    select deadline,false,true from
      (select max(p.seen_at)+interval '55 seconds' as deadline
       from ieo_presence.pages p where p.student_id=p_student and p.visible) t
    where deadline<=statement_timestamp() and
      (select t1.online from transitions t1 order by changed_at desc limit 1)
  ), spans as (
    select e.*,lead(changed_at) over w as ending,lead(estimated,1,false) over w as approx_end
    from effective e window w as (order by changed_at)
  ), bounds as (select statement_timestamp()-interval '72 hours' as cutoff)
  select greatest(s.changed_at,cutoff),s.ending,s.online,
    s.estimated and s.changed_at>=cutoff,s.approx_end,s.changed_at<cutoff
  from spans s cross join bounds where s.ending is null or s.ending>cutoff
  order by s.changed_at desc;
$$;
revoke all on function public.ieo_presence_history(uuid) from public,anon,authenticated;
grant execute on function public.ieo_presence_history(uuid) to authenticated;

-- Keep only the state at the window boundary, never the original older timestamp.
create function ieo_presence.prune()
returns void language plpgsql security invoker set search_path = '' as $$
declare
  sid uuid;
  cutoff timestamptz := statement_timestamp()-interval '72 hours';
begin
  for sid in select distinct student_id from ieo_presence.changes where changed_at<cutoff order by student_id loop
    perform pg_advisory_xact_lock(hashtextextended(sid::text,614));
    perform ieo_presence.expire(sid,clock_timestamp());
    insert into ieo_presence.changes(student_id,changed_at,online)
      select sid,cutoff,c.online from ieo_presence.changes c
      where c.student_id=sid and c.changed_at<cutoff order by c.changed_at desc limit 1
      on conflict do nothing;
    delete from ieo_presence.changes where student_id=sid and changed_at<cutoff;
    -- Keep a single last-seen snapshot for the existing status badge.
    delete from ieo_presence.pages where student_id=sid and seen_at<cutoff
      and page_id<>(select page_id from ieo_presence.pages where student_id=sid
                    order by seen_at desc, page_id limit 1);
  end loop;
end;
$$;
revoke all on function ieo_presence.prune() from public,anon,authenticated;
