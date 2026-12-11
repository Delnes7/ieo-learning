alter table public.ieo_study_events
  drop constraint ieo_study_event_content,
  add constraint ieo_study_event_content check (
  case kind
    when 'goal' then item ~ '^[0-9]{1,2}$'
      and (lesson_id <> 1 or item in ('0','1','2','3','4','5','6','80','81','82','83','84','85','86','87','88','89'))
      and checked is not null and answers is null
    when 'complete' then item = '' and checked is not null and answers is null
    when 'attempt' then item in ('warmup','practice','homework','expanded_application','homework_ped','day01_handout_check','practice_yed_xed','homework_yed_xed',
      'warmup_elasticity','practice_pes_equilibrium','homework_pes_equilibrium','warmup_pes_market','practice_surplus','practice_surplus_full','homework_surplus',
      'warmup_welfare','warmup_targeted','practice_intervention','homework_intervention',
      'warmup_surplus_policy','practice_externalities','homework_externalities')
      and checked is null and answers is not null and array_ndims(answers) = 1
      and case
        when item in ('warmup_surplus_policy','practice_externalities','homework_externalities') then lesson_id = 6
          and answers <@ array[0,1,2,3]::smallint[]
          and cardinality(answers) = case item when 'warmup_surplus_policy' then 7 when 'homework_externalities' then 10 else 5 end
        when item in ('warmup_welfare','warmup_targeted','practice_intervention','homework_intervention') then lesson_id = 5
          and answers <@ array[0,1,2,3]::smallint[]
          and cardinality(answers) = case item when 'warmup_welfare' then 7 when 'warmup_targeted' then 7 when 'homework_intervention' then 10 else 5 end
        when item in ('warmup_pes_market','practice_surplus','practice_surplus_full','homework_surplus') then lesson_id = 4
          and answers <@ array[0,1,2,3]::smallint[]
          and cardinality(answers) = case item when 'warmup_pes_market' then 7 when 'homework_surplus' then 10 else 5 end
        when item in ('warmup_elasticity','practice_pes_equilibrium','homework_pes_equilibrium') then lesson_id = 3
          and answers <@ array[0,1,2,3]::smallint[]
          and cardinality(answers) = case item when 'warmup_elasticity' then 7 when 'practice_pes_equilibrium' then 5 else 10 end
        when item in ('practice_yed_xed','homework_yed_xed') then lesson_id = 2
          and answers <@ array[0,1,2,3]::smallint[]
          and cardinality(answers) = case item when 'practice_yed_xed' then 5 else 10 end
        when item = 'day01_handout_check' then lesson_id = 1
          and answers <@ array[0,1,2,3]::smallint[] and cardinality(answers) = 6
        when item = 'homework_ped' then lesson_id = 1
          and answers <@ array[0,1,2,3]::smallint[] and cardinality(answers) = 10
        when item = 'expanded_application' then lesson_id between 1 and 21
          and answers <@ array[0,1,2,3]::smallint[] and cardinality(answers) = 1
        when lesson_id in (20,21) and item = 'practice'
          then answers <@ array[-1,0,1,2,3]::smallint[]
            and cardinality(answers) = case lesson_id when 20 then 30 when 21 then 16 end
        when lesson_id = 1
          then answers <@ array[0,1,2,3]::smallint[]
            and cardinality(answers) = case item when 'warmup' then 3 when 'practice' then 6 when 'homework' then 10 end
        else answers <@ array[0,1,2,3]::smallint[] and cardinality(answers) between 1 and 100
      end
    else false
  end
);
