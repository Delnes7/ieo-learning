create table public.ieo_lesson_access (
  teacher_id uuid not null,
  student_id uuid not null,
  lesson_id smallint not null check (lesson_id between 1 and 22),
  unlocked boolean not null,
  changed_at timestamptz not null default clock_timestamp(),
  primary key (teacher_id, student_id, lesson_id),
  foreign key (teacher_id, student_id)
    references public.ieo_teacher_students (teacher_id, student_id) on delete cascade
);

create index ieo_lesson_access_student_idx
  on public.ieo_lesson_access (student_id, lesson_id) where unlocked;

alter table public.ieo_lesson_access enable row level security;
revoke all on public.ieo_lesson_access from public, anon, authenticated;
grant select on public.ieo_lesson_access to authenticated;
grant insert (teacher_id, student_id, lesson_id, unlocked),
  update (unlocked, changed_at) on public.ieo_lesson_access to authenticated;

create policy "Teachers and students can see their lesson access"
  on public.ieo_lesson_access for select to authenticated
  using (teacher_id = (select auth.uid()) or student_id = (select auth.uid()));

create policy "Teachers grant access to their own students"
  on public.ieo_lesson_access for insert to authenticated
  with check (teacher_id = (select auth.uid()));

create policy "Teachers change access for their own students"
  on public.ieo_lesson_access for update to authenticated
  using (teacher_id = (select auth.uid()))
  with check (teacher_id = (select auth.uid()));

create function public.ieo_set_lesson_access(p_student_id uuid, p_lesson_id smallint, p_unlocked boolean)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.ieo_teacher_students as link
    where link.teacher_id = (select auth.uid()) and link.student_id = p_student_id
  ) then
    raise insufficient_privilege using message = 'A teacher can only change access for a linked student.';
  end if;

  insert into public.ieo_lesson_access (teacher_id, student_id, lesson_id, unlocked)
    values ((select auth.uid()), p_student_id, p_lesson_id, p_unlocked)
    on conflict (teacher_id, student_id, lesson_id) do update
    set unlocked = excluded.unlocked, changed_at = clock_timestamp();
end;
$$;

revoke all on function public.ieo_set_lesson_access(uuid,smallint,boolean) from public, anon, authenticated;
grant execute on function public.ieo_set_lesson_access(uuid,smallint,boolean) to authenticated;

alter policy "Only linked students record their own activity" on public.ieo_study_events
  with check (
    student_id = (select auth.uid())
    and exists (
      select 1 from public.ieo_lesson_access as access
      where access.student_id = (select auth.uid())
        and access.lesson_id = ieo_study_events.lesson_id
        and access.unlocked
    )
  );
