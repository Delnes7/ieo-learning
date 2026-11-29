create table public.ieo_teacher_students (
  teacher_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  student_label text not null default '学生',
  primary key (teacher_id, student_id),
  constraint distinct_accounts check (teacher_id <> student_id),
  constraint student_label_length check (length(btrim(student_label)) between 1 and 60)
);

create index ieo_teacher_students_student_idx
  on public.ieo_teacher_students (student_id);

create table public.ieo_study_events (
  student_id uuid not null references auth.users(id) on delete cascade,
  event_id uuid not null,
  lesson_id smallint not null check (lesson_id between 1 and 22),
  kind text not null,
  item text not null,
  checked boolean,
  answers smallint[],
  occurred_at timestamptz not null check (isfinite(occurred_at)),
  recorded_at timestamptz not null default clock_timestamp(),
  primary key (student_id, event_id),
  constraint ieo_study_event_content check (
    case kind
      when 'goal' then item ~ '^[0-9]{1,2}$'
        and (lesson_id <> 1 or item in ('0', '1', '2', '3', '4', '5', '6'))
        and checked is not null and answers is null
      when 'complete' then item = '' and checked is not null and answers is null
      when 'attempt' then item in ('warmup', 'practice', 'homework')
        and checked is null and answers is not null
        and array_ndims(answers) = 1
        and answers <@ array[0,1,2,3]::smallint[]
        and case when lesson_id = 1 then cardinality(answers) =
          case item when 'warmup' then 3 when 'practice' then 6 when 'homework' then 10 end
          else cardinality(answers) between 1 and 100 end
      else false
    end
  )
);

create index ieo_study_events_recorded_idx
  on public.ieo_study_events (recorded_at, event_id);

alter table public.ieo_teacher_students enable row level security;
alter table public.ieo_study_events enable row level security;

revoke all on public.ieo_teacher_students, public.ieo_study_events from public, anon, authenticated;
grant select on public.ieo_teacher_students, public.ieo_study_events to authenticated;
grant insert (student_id, event_id, lesson_id, kind, item, checked, answers, occurred_at)
  on public.ieo_study_events to authenticated;

create policy "Teacher and student can see their own links"
  on public.ieo_teacher_students for select to authenticated
  using (teacher_id = (select auth.uid()) or student_id = (select auth.uid()));

create policy "Students read their records and teachers read linked records"
  on public.ieo_study_events for select to authenticated
  using (
    student_id = (select auth.uid())
    or student_id in (
      select link.student_id from public.ieo_teacher_students as link
      where link.teacher_id = (select auth.uid())
    )
  );

create policy "Only linked students record their own activity"
  on public.ieo_study_events for insert to authenticated
  with check (
    student_id = (select auth.uid())
    and exists (
      select 1 from public.ieo_teacher_students as link
      where link.student_id = (select auth.uid())
    )
  );
