-- JLPT N3 beside N5 and N4.
--
-- 1. A class may lay out its daily set like the N3 test ('jlpt-n3').
-- 2. A full N3 daily set holds the 74 language and reading questions of one test and 10 listening,
--    so daily sets and the practice assignments behind them may hold up to 90 questions (70
--    before). The web still lets a teacher pick at most 70 questions for an assignment.
-- 3. A mock exam may be an N3 exam. The N3 test has 102 questions, so a mock exam may hold up to
--    120 (100 before); its pass mark is 95/180, stored as 53%.
-- Submitted work and existing classes are not changed.
begin;

alter table public.classes drop constraint classes_daily_practice_format_check;
alter table public.classes add constraint classes_daily_practice_format_check
  check (daily_practice_format in ('balanced', 'jlpt-n3', 'jlpt-n4', 'jlpt-n5'));

alter table public.classes drop constraint classes_daily_practice_size_check;
alter table public.classes add constraint classes_daily_practice_size_check
  check (daily_practice_size between 3 and 90);

alter table public.assignment_exams drop constraint assignment_exams_level_check;
alter table public.assignment_exams add constraint assignment_exams_level_check
  check (level in ('N5', 'N4', 'N3'));

create or replace function public.set_daily_practice(
  p_teacher_id uuid, p_class_id uuid, p_size integer, p_lesson_id text default null,
  p_listening_count integer default null, p_format text default null
) returns void language plpgsql security invoker set search_path = '' as $$
begin
  if p_size is not null and p_size not between 3 and 90 then
    raise exception 'reng:invalid_input';
  end if;
  if p_listening_count is not null and p_listening_count not between 0 and 10 then
    raise exception 'reng:invalid_input';
  end if;
  if p_format is not null and p_format not in ('balanced', 'jlpt-n3', 'jlpt-n4', 'jlpt-n5') then
    raise exception 'reng:invalid_input';
  end if;
  if not exists (select 1 from public.classes where id = p_class_id and teacher_id = p_teacher_id) then
    raise exception 'reng:class_not_found';
  end if;
  if p_lesson_id is not null and not exists (
    select 1 from public.class_lessons where class_id = p_class_id and lesson_id = p_lesson_id
  ) then
    raise exception 'reng:lesson_not_in_class';
  end if;
  update public.classes
    set daily_practice_size = p_size, daily_practice_lesson_id = p_lesson_id,
      daily_listening_count = p_listening_count,
      daily_practice_format = coalesce(p_format, daily_practice_format)
    where id = p_class_id and teacher_id = p_teacher_id;
end;
$$;

create or replace function public.publish_assignment(
  p_teacher_id uuid, p_class_id uuid, p_lesson_id text, p_title text, p_mode text,
  p_due_at timestamptz, p_allow_late boolean, p_pass_score integer, p_max_attempts integer,
  p_feedback_policy text, p_practice_question_ids text[], p_test_questions jsonb
) returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  v_version_id uuid;
  v_questions jsonb;
  v_assignment_id uuid;
  v_items jsonb;
begin
  if not exists (
    select 1 from public.classes c join public.profiles p on p.id = c.teacher_id
    where c.id = p_class_id and c.teacher_id = p_teacher_id and p.role = 'teacher' and c.active
  ) then
    raise exception 'reng:class_not_found';
  end if;
  select cl.lesson_version_id into v_version_id from public.class_lessons cl
    where cl.class_id = p_class_id and cl.lesson_id = p_lesson_id;
  if v_version_id is null then
    raise exception 'reng:lesson_not_in_class';
  end if;
  if p_due_at is not null and p_due_at <= now() then
    raise exception 'reng:due_in_past';
  end if;
  if p_mode = 'practice' then
    if p_test_questions is not null or coalesce(cardinality(p_practice_question_ids), 0) not between 1 and 90
      or cardinality(p_practice_question_ids) <> (select count(distinct id) from unnest(p_practice_question_ids) id) then
      raise exception 'reng:invalid_items';
    end if;
    select v.content -> 'questions' into v_questions from public.lesson_versions v where v.id = v_version_id;
    select jsonb_agg(public.with_answer_variants(p_lesson_id, question.value) order by requested.position)
      into v_items
      from unnest(p_practice_question_ids) with ordinality as requested(id, position)
      join jsonb_array_elements(v_questions) question on question.value ->> 'id' = requested.id;
    if coalesce(jsonb_array_length(v_items), 0) <> cardinality(p_practice_question_ids) then
      raise exception 'reng:invalid_items';
    end if;
  elsif p_mode = 'test' then
    if coalesce(cardinality(p_practice_question_ids), 0) <> 0 or jsonb_typeof(p_test_questions) is distinct from 'array'
      or jsonb_array_length(p_test_questions) not between 1 and 90 then
      raise exception 'reng:invalid_items';
    end if;
    v_items := p_test_questions;
  else
    raise exception 'reng:invalid_mode';
  end if;
  insert into public.assignments(class_id, lesson_id, lesson_version_id, title, mode, due_at,
      allow_late, pass_score, max_attempts, feedback_policy)
    values (p_class_id, p_lesson_id, v_version_id, btrim(p_title), p_mode, p_due_at,
      p_allow_late, p_pass_score, p_max_attempts, p_feedback_policy)
    returning id into v_assignment_id;
  insert into public.assignment_items(assignment_id, question_id, position, question_snapshot)
    select v_assignment_id, item.value ->> 'id', item.position::integer, item.value
    from jsonb_array_elements(v_items) with ordinality as item(value, position);
  update public.assignments a set status = 'published', published_at = now()
    where a.id = v_assignment_id;
  return v_assignment_id;
end;
$$;

create or replace function public.publish_jlpt_mock_exam(
  p_teacher_id uuid, p_class_id uuid, p_lesson_id text, p_title text, p_level text,
  p_due_at timestamptz, p_time_limit_minutes integer, p_feedback_policy text,
  p_question_ids text[]
) returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  v_version_id uuid;
  v_questions jsonb;
  v_items jsonb;
  v_assignment_id uuid;
begin
  if not exists (
    select 1 from public.classes c join public.profiles p on p.id = c.teacher_id
    where c.id = p_class_id and c.teacher_id = p_teacher_id and p.role = 'teacher' and c.active
  ) then
    raise exception 'reng:class_not_found';
  end if;
  if p_level is null or p_level not in ('N5', 'N4', 'N3')
    or p_time_limit_minutes is null or p_time_limit_minutes not between 5 and 240
    or p_feedback_policy is null or p_feedback_policy not in ('after_submit', 'after_due') then
    raise exception 'reng:invalid_input';
  end if;
  if p_due_at is null or p_due_at <= now() then
    raise exception 'reng:due_in_past';
  end if;
  select cl.lesson_version_id into v_version_id from public.class_lessons cl
    where cl.class_id = p_class_id and cl.lesson_id = p_lesson_id;
  if v_version_id is null then
    raise exception 'reng:lesson_not_in_class';
  end if;
  if coalesce(cardinality(p_question_ids), 0) not between 1 and 120
    or cardinality(p_question_ids) <> (select count(distinct id) from unnest(p_question_ids) id) then
    raise exception 'reng:invalid_items';
  end if;
  select v.content -> 'questions' into v_questions from public.lesson_versions v
    where v.id = v_version_id;
  select jsonb_agg(public.with_answer_variants(p_lesson_id, question.value) order by requested.position)
    into v_items
    from unnest(p_question_ids) with ordinality as requested(id, position)
    join jsonb_array_elements(v_questions) question on question.value ->> 'id' = requested.id;
  if coalesce(jsonb_array_length(v_items), 0) <> cardinality(p_question_ids) then
    raise exception 'reng:invalid_items';
  end if;
  -- The pass mark of the assignment is the exam's total pass mark out of 180 (80 for N5, 90 for
  -- N4, 95 for N3); the section minimums are shown with the estimate on the results page.
  insert into public.assignments(class_id, lesson_id, lesson_version_id, title, mode, due_at,
      allow_late, pass_score, max_attempts, feedback_policy)
    values (p_class_id, p_lesson_id, v_version_id, btrim(p_title), 'test', p_due_at, false,
      case p_level when 'N5' then 45 when 'N4' then 50 else 53 end, 1, p_feedback_policy)
    returning id into v_assignment_id;
  insert into public.assignment_items(assignment_id, question_id, position, question_snapshot)
    select v_assignment_id, item.value ->> 'id', item.position::integer, item.value
    from jsonb_array_elements(v_items) with ordinality as item(value, position);
  insert into public.assignment_exams(assignment_id, level, time_limit_minutes)
    values (v_assignment_id, p_level, p_time_limit_minutes);
  update public.assignments a set status = 'published', published_at = now()
    where a.id = v_assignment_id;
  return v_assignment_id;
end;
$$;

commit;
