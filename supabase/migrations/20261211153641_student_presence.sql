-- Each page has its own lease. A background tab must not sign out another device.
create schema ieo_presence;
revoke all on schema ieo_presence from public, anon;
grant usage on schema ieo_presence to authenticated;

create table ieo_presence.pages (
  student_id uuid not null references auth.users(id) on delete cascade,
  page_id uuid not null,
  revision bigint not null check (revision > 0),
  visible boolean not null,
  seen_at timestamptz not null,
  primary key (student_id, page_id)
);
alter table ieo_presence.pages enable row level security;
revoke all on ieo_presence.pages from public, anon, authenticated;
grant select on ieo_presence.pages to authenticated;
create policy linked_teacher_read on ieo_presence.pages for select to authenticated
  using (student_id in (select link.student_id from public.ieo_teacher_students link
                        where link.teacher_id = (select auth.uid())));

-- Only this private routine can write. Identity and time come from the server.
create function ieo_presence.report(p_page uuid, p_revision bigint, p_visible boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  student uuid := auth.uid();
  stamp timestamptz := clock_timestamp();
begin
  if not exists (select 1 from public.ieo_teacher_students where student_id = student) then
    raise insufficient_privilege using message = 'Linked student required';
  end if;
  insert into ieo_presence.pages as old (student_id,page_id,revision,visible,seen_at)
    values (student,p_page,p_revision,p_visible,stamp)
    on conflict (student_id,page_id) do update
    set revision = excluded.revision, visible = excluded.visible,
        seen_at = greatest(old.seen_at, excluded.seen_at)
    where old.revision < excluded.revision;
  -- Retain the last contact after expiry, prune abandoned tabs on the next visit.
  if found and p_visible then
    delete from ieo_presence.pages where student_id = student and page_id <> p_page
      and seen_at < stamp - interval '2 minutes';
  end if;
end;
$$;
create function public.ieo_report_presence(p_page uuid, p_revision bigint, p_visible boolean)
returns void language sql security invoker set search_path = '' as $$
  select ieo_presence.report(p_page,p_revision,p_visible);
$$;
create function public.ieo_student_presence()
returns table(student_id uuid, last_seen timestamptz, online boolean)
language sql stable security invoker set search_path = '' as $$
  select p.student_id, max(p.seen_at),
    bool_or(p.visible and p.seen_at > statement_timestamp() - interval '55 seconds')
  from ieo_presence.pages p group by p.student_id;
$$;
revoke all on function ieo_presence.report(uuid,bigint,boolean),
  public.ieo_report_presence(uuid,bigint,boolean), public.ieo_student_presence() from public, anon, authenticated;
grant execute on function ieo_presence.report(uuid,bigint,boolean),
  public.ieo_report_presence(uuid,bigint,boolean), public.ieo_student_presence() to authenticated;
