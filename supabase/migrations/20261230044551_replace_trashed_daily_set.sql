-- A teacher who moved today's daily set to the trash could not give the class another one that day.
-- daily_practice_runs keeps one row per class and day, and that row still named the set in the
-- trash, so publish_daily_practice returned it: the app said today's set was already there while
-- learners saw nothing.
--
-- A set in the trash no longer holds its day: the next one takes its place in the run. The trashed
-- set stays in the trash, and is an ordinary assignment if the teacher takes it back. No stored row
-- changes here. The web before this change never calls the function for a day that has a run, and
-- the web after it still says the set is already there without this migration, so the two can be
-- deployed in either order.
begin;

grant update (assignment_id) on public.daily_practice_runs to service_role;

-- 202610290006 without trashed assignments.
create or replace function public.publish_daily_practice(
  p_class_id uuid, p_practice_date date, p_lesson_id text, p_question_ids text[], p_due_at timestamptz
) returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  existing_assignment uuid;
  class_row public.classes%rowtype;
  new_assignment uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('daily:' || p_class_id::text || ':' || p_practice_date::text, 0));
  select r.assignment_id into existing_assignment
    from public.daily_practice_runs r join public.assignments a on a.id = r.assignment_id
    where r.class_id = p_class_id and r.practice_date = p_practice_date and a.status <> 'deleted';
  if found then
    return existing_assignment;
  end if;
  select * into class_row from public.classes
    where id = p_class_id and active and daily_practice_size is not null;
  if not found then
    raise exception 'reng:class_not_found';
  end if;
  new_assignment := public.publish_assignment(
    class_row.teacher_id, p_class_id, p_lesson_id,
    'Luyện tập hằng ngày ' || to_char(p_practice_date, 'DD/MM'),
    'practice', p_due_at, true, class_row.pass_score, 3, 'after_submit', p_question_ids, null);
  insert into public.daily_practice_runs(class_id, practice_date, assignment_id)
    values (p_class_id, p_practice_date, new_assignment)
    on conflict (class_id, practice_date) do update set assignment_id = excluded.assignment_id;
  return new_assignment;
end;
$$;

commit;
