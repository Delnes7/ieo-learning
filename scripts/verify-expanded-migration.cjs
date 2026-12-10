// Run against an isolated, in-memory PostgreSQL instance using PGlite.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { PGlite } = require(process.env.PGLITE_MODULE || '@electric-sql/pglite');

async function main() {
  const db = new PGlite();
  const migrationDir = path.join(__dirname, '../supabase/migrations');
  const migrations = fs.readdirSync(migrationDir).filter(name => name.endsWith('.sql')).sort();
  const apply = name => db.exec(fs.readFileSync(path.join(migrationDir, name), 'utf8'));
  const teacher = '00000000-0000-0000-0000-000000000001';
  const student = '00000000-0000-0000-0000-000000000002';
  const outsider = '00000000-0000-0000-0000-000000000003';
  const asUser = async id => {
    await db.exec('reset role; set role authenticated;');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  };
  const count = async () => Number((await db.query('select count(*) from public.ieo_study_events')).rows[0].count);
  const record = (id, day, kind, item, checked, answers) => db.query(
    'insert into public.ieo_study_events (student_id, event_id, lesson_id, kind, item, checked, answers, occurred_at) values ($1,gen_random_uuid(),$2,$3,$4,$5,$6,now())',
    [id, day, kind, item, checked, answers]
  );
  try {
    await db.exec(`create role anon; create role authenticated;
      create schema auth; create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
      grant usage on schema auth to authenticated;`);
    for (const name of migrations.filter(name => !name.includes('expanded_lesson_events') && !name.includes('day01_homework_ped') && !name.includes('day01_handout_check') && !name.includes('day02_assessments') && !name.includes('day03_assessments') && !name.includes('day04_assessments') && !name.includes('day04_full_practice'))) await apply(name);
    for (const id of [teacher, student, outsider]) await db.query('insert into auth.users values ($1)', [id]);
    await db.query('insert into public.ieo_teacher_students (teacher_id,student_id) values ($1,$2)', [teacher,student]);
    await asUser(teacher);
    await db.query('select public.ieo_set_lesson_access($1,1::smallint,true)', [student]);
    await asUser(student);
    await record(student,1,'goal','0',true,null);
    await record(student,1,'attempt','practice',null,[0,1,2,3,1,2]);
    assert.equal(await count(),2);
    await assert.rejects(record(student,1,'attempt','expanded_application',null,[0]), {code:'23514'});

    await db.exec('reset role');
    await apply(migrations.find(name=>name.includes('expanded_lesson_events')));
    await asUser(student);
    assert.equal(await count(),2);
    await record(student,1,'goal','80',true,null);
    await record(student,1,'attempt','expanded_application',null,[2]);
    await assert.rejects(record(student,1,'attempt','expanded_application',null,[0,1]), {code:'23514'});
    await assert.rejects(record(student,1,'attempt','expanded_application',null,[4]), {code:'23514'});
    await assert.rejects(record(student,2,'attempt','expanded_application',null,[0]), {code:'42501'});
    await db.exec('reset role');
    await apply(migrations.find(name=>name.includes('day01_homework_ped')));
    await asUser(student);
    const homework = [1,0,3,0,2,3,2,1,1,3];
    await record(student,1,'attempt','homework',null,homework);
    await record(student,1,'attempt','homework_ped',null,homework);
    await assert.rejects(record(student,1,'attempt','homework_ped',null,[0]), {code:'23514'});
    await db.exec('reset role');
    await apply(migrations.find(name=>name.includes('day01_handout_check')));
    await asUser(student);
    await record(student,1,'attempt','day01_handout_check',null,[0,1,2,3,0,1]);
    await assert.rejects(record(student,1,'attempt','day01_handout_check',null,[0]), {code:'23514'});
    await asUser(outsider);
    assert.equal(await count(),0);
    await asUser(teacher);
    assert.equal(await count(),7);
    await db.query('select public.ieo_set_lesson_access($1,1::smallint,false)', [student]);
    await asUser(student);
    await assert.rejects(record(student,1,'goal','80',false,null), {code:'42501'});
    await db.exec('reset role');
    await apply(migrations.find(name=>name.includes('day02_assessments')));
    await assert.rejects(record(student,1,'attempt','practice_yed_xed',null,[0,1,2,3,0]), {code:'23514'});
    await asUser(teacher);
    assert.equal(await count(),7);
    await db.query('select public.ieo_set_lesson_access($1,2::smallint,true)', [student]);
    await asUser(student);
    await record(student,2,'attempt','practice_yed_xed',null,[0,1,2,3,0]);
    await record(student,2,'attempt','homework_yed_xed',null,[2,0,3,1,2,0,1,3,2,0]);
    await record(student,2,'goal','90',true,null);
    await assert.rejects(record(student,2,'attempt','practice_yed_xed',null,[0,1]), {code:'23514'});
    await asUser(teacher);
    assert.equal(await count(),10);
    await db.query('select public.ieo_set_lesson_access($1,2::smallint,false)', [student]);
    await asUser(student);
    await assert.rejects(record(student,2,'attempt','practice_yed_xed',null,[0,1,2,3,0]), {code:'42501'});
    await db.exec('reset role');
    await apply(migrations.find(name=>name.includes('day03_assessments')));
    await asUser(teacher);
    assert.equal(await count(),10);
    await db.query('select public.ieo_set_lesson_access($1,3::smallint,true)', [student]);
    await asUser(student);
    await record(student,3,'attempt','warmup_elasticity',null,[2,0,1,3,2,0,3]);
    await record(student,3,'attempt','practice_pes_equilibrium',null,[1,2,0,3,1]);
    await record(student,3,'attempt','homework_pes_equilibrium',null,[1,2,3,0,2,1,3,0,2,1]);
    await assert.rejects(record(student,3,'attempt','warmup_elasticity',null,[2,0,1]), {code:'23514'});
    await assert.rejects(record(student,3,'attempt','practice_pes_equilibrium',null,[1,2,0,3,-1]), {code:'23514'});
    await assert.rejects(record(student,3,'attempt','practice_yed_xed',null,[1,2,0,3,1]), {code:'23514'});
    await asUser(teacher);
    assert.equal(await count(),13);
    await db.query('select public.ieo_set_lesson_access($1,3::smallint,false)', [student]);
    await asUser(student);
    await assert.rejects(record(student,3,'attempt','practice_pes_equilibrium',null,[1,2,0,3,1]), {code:'42501'});
    await db.exec('reset role');
    await apply(migrations.find(name=>name.includes('day04_assessments')));
    await asUser(teacher);
    assert.equal(await count(),13);
    await db.query('select public.ieo_set_lesson_access($1,4::smallint,true)', [student]);
    await asUser(student);
    await record(student,4,'attempt','warmup_pes_market',null,[1,2,0,3,1,2,0]);
    await record(student,4,'attempt','practice_surplus',null,[0,1,2,3,0]);
    await record(student,4,'attempt','homework_surplus',null,[2,0,3,1,2,0,3,1,2,0]);
    await record(student,4,'complete','',true,null);
    await assert.rejects(record(student,4,'attempt','practice_surplus',null,[0]), {code:'23514'});
    await assert.rejects(record(student,4,'attempt','practice_surplus',null,[0,1,2,3,4]), {code:'23514'});
    await assert.rejects(record(student,4,'attempt','practice_pes_equilibrium',null,[0,1,2,3,0]), {code:'23514'});
    await asUser(teacher);
    assert.equal(await count(),17);
    await db.query('select public.ieo_set_lesson_access($1,4::smallint,false)', [student]);
    await asUser(student);
    await assert.rejects(record(student,4,'attempt','practice_surplus',null,[0,1,2,3,0]), {code:'42501'});
    await db.exec('reset role');
    await apply(migrations.find(name=>name.includes('day04_full_practice')));
    await asUser(teacher);
    assert.equal(await count(),17);
    await db.query('select public.ieo_set_lesson_access($1,4::smallint,true)', [student]);
    await asUser(student);
    await record(student,4,'attempt','practice_surplus_full',null,[1,2,0,3,1]);
    await record(student,4,'goal','90',true,null);
    await assert.rejects(record(student,4,'attempt','practice_surplus_full',null,[1,2]), {code:'23514'});
    await asUser(teacher);
    assert.equal(await count(),19);
    await db.query('select public.ieo_set_lesson_access($1,4::smallint,false)', [student]);
    await asUser(student);
    await assert.rejects(record(student,4,'attempt','practice_surplus_full',null,[1,2,0,3,1]), {code:'42501'});
    console.log('Migration preserves old events, accepts new entries and keeps access and relock enforcement.');
  } finally {
    await db.close();
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
