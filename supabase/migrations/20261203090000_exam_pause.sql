-- Pausing a timed exam (03/12/2026): the learner stops the clock where they are and goes on later.
--
-- The whole clock of an attempt derives from submissions.started_at (the time limit, the section
-- windows, the minute's grace, the hand-in of an attempt whose time ran out). A pause therefore
-- only records when it began (paused_at); resuming moves started_at, and the finish times of the
-- sections handed in early (draft_answers.finishedSections), forward by the time spent paused, so
-- every formula that reads them stays right without knowing about pauses. While paused the
-- attempt's own time limit is judged at paused_at, so it never runs out; the class deadline
-- (assignments.due_at) is real time and still hands the attempt in.
--
-- check_open_attempt answers 'paused' once everything else passed, so a save or submit from a tab
-- that still shows the questions is refused (save_attempt_draft and submit_attempt return the
-- status as it is). Only timed exams (assignment_exams) can be paused.
--
-- started_at is otherwise fixed by submission_guard, so the guard lets resume_attempt, and only it
-- (a transaction setting, like reng.regrade), move it, by exactly the time paused. That time adds
-- up in paused_total, so the moment the learner really began stays started_at - paused_total.
begin;

alter table public.submissions
  add column paused_at timestamptz,
  add column paused_total interval not null default interval '0 seconds';

-- 202611030001 plus the one move of started_at a resume makes.
create or replace function public.guard_submission_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and old.status = 'submitted'
    and coalesce(current_setting('reng.regrade', true), '') = 'on'
    and to_jsonb(new) - array['score', 'passed'] = to_jsonb(old) - array['score', 'passed'] then
    return new;
  end if;
  if tg_op = 'DELETE' or old.status = 'submitted' then
    raise exception 'reng:submission_immutable';
  end if;
  if (new.id, new.assignment_id, new.user_id, new.attempt_no)
    is distinct from (old.id, old.assignment_id, old.user_id, old.attempt_no) then
    raise exception 'reng:submission_immutable';
  end if;
  if new.started_at is distinct from old.started_at and not (
    coalesce(current_setting('reng.resume', true), '') = 'on'
    and old.paused_at is not null and new.paused_at is null
    and new.started_at = old.started_at + (new.paused_total - old.paused_total)
  ) then
    raise exception 'reng:submission_immutable';
  end if;
  return new;
end;
$$;

-- 20261109032029 plus a paused attempt: its time limit is judged at the moment it was paused.
create or replace function public.check_open_attempt(p_user_id uuid, p_submission_id uuid)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  v_submission public.submissions%rowtype;
  v_assignment public.assignments%rowtype;
  v_limit integer;
begin
  select s.* into v_submission from public.submissions s
    where s.id = p_submission_id and s.user_id = p_user_id for update;
  if not found then
    return 'not_found';
  end if;
  if v_submission.status = 'submitted' then
    return 'submitted';
  end if;
  select a.* into v_assignment from public.assignments a where a.id = v_submission.assignment_id;
  if not exists (
    select 1 from public.enrollments e
    where e.class_id = v_assignment.class_id and e.user_id = p_user_id and e.left_at is null
  ) then
    return 'not_found';
  end if;
  if v_assignment.status <> 'published'
    or not exists (select 1 from public.classes c where c.id = v_assignment.class_id and c.active) then
    return 'closed';
  end if;
  if v_assignment.due_at is not null and now() > v_assignment.due_at and not v_assignment.allow_late then
    return 'past_due';
  end if;
  select e.time_limit_minutes into v_limit from public.assignment_exams e
    where e.assignment_id = v_assignment.id;
  if v_limit is not null
    and coalesce(v_submission.paused_at, now())
      > v_submission.started_at + make_interval(mins => v_limit) + interval '1 minute' then
    return 'past_due';
  end if;
  if v_submission.paused_at is not null then
    return 'paused';
  end if;
  return 'open';
end;
$$;

-- 20261109032029 plus paused attempts, whose time limit does not run out.
create or replace function public.list_expired_attempts(p_limit integer)
returns table(submission_id uuid, assignment_id uuid, draft_revision integer, draft_answers jsonb)
language sql stable security invoker set search_path = '' as $$
  select s.id, s.assignment_id, s.draft_revision, s.draft_answers
  from public.submissions s
  join public.assignments a on a.id = s.assignment_id
  left join public.assignment_exams e on e.assignment_id = a.id
  where s.status = 'in_progress'
    and a.status = 'published'
    and (
      (a.due_at is not null and a.due_at < now() and not a.allow_late)
      or s.started_at + make_interval(mins => e.time_limit_minutes) + interval '1 minute'
        < coalesce(s.paused_at, now())
    )
    and exists (select 1 from public.classes c where c.id = a.class_id and c.active)
    and exists (
      select 1 from public.enrollments e2
      where e2.class_id = a.class_id and e2.user_id = s.user_id and e2.left_at is null
    )
    and not exists (
      select 1 from public.submissions earlier
      where earlier.assignment_id = s.assignment_id and earlier.user_id = s.user_id
        and earlier.status = 'submitted'
    )
  order by least(
      case when not a.allow_late then a.due_at end,
      s.started_at + make_interval(mins => e.time_limit_minutes)
    ), s.id
  limit greatest(least(p_limit, 500), 1);
$$;

-- 20261109032029 plus paused attempts: handed in only by the deadline, at the deadline.
create or replace function public.submit_expired_attempt(
  p_submission_id uuid, p_expected_revision integer, p_results jsonb, p_score integer,
  p_max_score integer, p_mistake_state jsonb, p_scheduler_version text
) returns table(status text)
language plpgsql security invoker set search_path = '' as $$
declare
  v_submission public.submissions%rowtype;
  v_assignment public.assignments%rowtype;
  v_item_count integer;
  v_limit integer;
  v_handed_in_at timestamptz;
  v_is_expired boolean;
begin
  select s.* into v_submission from public.submissions s where s.id = p_submission_id for update;
  if not found then
    return query select 'not_found'::text;
    return;
  end if;
  if v_submission.status = 'submitted' then
    return query select 'already_submitted'::text;
    return;
  end if;
  select a.* into v_assignment from public.assignments a where a.id = v_submission.assignment_id;
  select e.time_limit_minutes into v_limit from public.assignment_exams e
    where e.assignment_id = v_assignment.id;
  -- A paused attempt is handed in only by its deadline, at the deadline: its own time limit stands
  -- still while it is paused.
  v_handed_in_at := least(
    case when v_assignment.due_at is not null and not v_assignment.allow_late
      then v_assignment.due_at end,
    case when v_limit is not null and v_submission.paused_at is null
      then v_submission.started_at + make_interval(mins => v_limit) end
  );
  v_is_expired := (
      v_assignment.due_at is not null and not v_assignment.allow_late
      and now() > v_assignment.due_at
    ) or (
      v_limit is not null
      and coalesce(v_submission.paused_at, now())
        > v_submission.started_at + make_interval(mins => v_limit) + interval '1 minute'
    );
  -- The conditions of list_expired_attempts, checked again under the row lock.
  if v_assignment.status <> 'published'
    or not coalesce(v_is_expired, false)
    or not exists (
      select 1 from public.classes c where c.id = v_assignment.class_id and c.active
    )
    or not exists (
      select 1 from public.enrollments e
      where e.class_id = v_assignment.class_id and e.user_id = v_submission.user_id
        and e.left_at is null
    )
    or exists (
      select 1 from public.submissions earlier
      where earlier.assignment_id = v_submission.assignment_id
        and earlier.user_id = v_submission.user_id and earlier.status = 'submitted'
    ) then
    return query select 'not_expired'::text;
    return;
  end if;
  if v_submission.draft_revision <> p_expected_revision then
    return query select 'conflict'::text;
    return;
  end if;
  -- The same result checks as submit_attempt (202610280006).
  select count(*) into v_item_count from public.assignment_items i
    where i.assignment_id = v_assignment.id;
  if jsonb_typeof(p_results) is distinct from 'array'
    or jsonb_array_length(p_results) <> v_item_count
    or (select count(distinct r.value ->> 'question_id') from jsonb_array_elements(p_results) r) <> v_item_count
    or exists (
      select 1 from jsonb_array_elements(p_results) r
      left join public.assignment_items i
        on i.assignment_id = v_assignment.id and i.question_id = r.value ->> 'question_id'
      where i.question_id is null
        or jsonb_typeof(r.value -> 'is_correct') is distinct from 'boolean'
        or jsonb_typeof(r.value -> 'points_earned') is distinct from 'number'
        or (r.value ->> 'points_earned')::numeric is distinct from (
          case when (r.value ->> 'is_correct')::boolean
            then (i.question_snapshot ->> 'points')::numeric else 0 end
        )
        or case
          when not (r.value ? 'listen_count') then false
          when jsonb_typeof(r.value -> 'listen_count') is distinct from 'number' then true
          else (r.value ->> 'listen_count')::numeric not between 0 and 100
            or (r.value ->> 'listen_count')::numeric % 1 <> 0
            or ((r.value ->> 'listen_count')::numeric > 0
              and i.question_snapshot ->> 'type' not in ('listen', 'dictation'))
        end
    )
    or p_score is distinct from (
      select sum((r.value ->> 'points_earned')::integer) from jsonb_array_elements(p_results) r
    )
    or p_max_score is distinct from (
      select sum((i.question_snapshot ->> 'points')::integer) from public.assignment_items i
      where i.assignment_id = v_assignment.id
    ) then
    return query select 'invalid_results'::text;
    return;
  end if;
  insert into public.answers(submission_id, question_id, raw, is_correct, points_earned,
      listen_count)
    select p_submission_id, r.value ->> 'question_id', coalesce(r.value -> 'raw', 'null'::jsonb),
      (r.value ->> 'is_correct')::boolean, (r.value ->> 'points_earned')::integer,
      coalesce((r.value ->> 'listen_count')::integer, 0)
    from jsonb_array_elements(p_results) r;
  -- Handed in when time ran out with what was saved by then: not late, and the draft stays.
  update public.submissions s set status = 'submitted',
      score = p_score, max_score = p_max_score,
      passed = p_score * 100 >= v_assignment.pass_score * p_max_score,
      is_late = false, submitted_at = coalesce(v_handed_in_at, now())
    where s.id = p_submission_id;
  insert into public.srs_cards(user_id, item_type, source_id, item_id, scheduler_version,
      scheduler_state, due)
    select v_submission.user_id, 'mistake', v_assignment.id::text, r.value ->> 'question_id',
      p_scheduler_version, p_mistake_state,
      case when v_assignment.feedback_policy = 'after_due'
        then greatest(now(), v_assignment.due_at) else now() end
    from jsonb_array_elements(p_results) r
    where not (r.value ->> 'is_correct')::boolean
    on conflict (user_id, item_type, source_id, item_id) do update
      set correct_streak = 0, resolved_at = null, due = excluded.due,
        revision = public.srs_cards.revision + 1, updated_at = now();
  return query select 'submitted'::text;
end;
$$;

-- Stops the clock. Asking again for an attempt that is already paused is not an error, so a
-- double click or a retry after a lost reply ends the same way.
create function public.pause_attempt(p_user_id uuid, p_submission_id uuid)
returns table(status text)
language plpgsql security invoker set search_path = '' as $$
declare
  v_status text := public.check_open_attempt(p_user_id, p_submission_id);
  v_submission public.submissions%rowtype;
  v_limit integer;
begin
  if v_status = 'paused' then
    return query select 'paused'::text;
    return;
  end if;
  if v_status <> 'open' then
    return query select v_status;
    return;
  end if;
  select s.* into v_submission from public.submissions s where s.id = p_submission_id;
  select e.time_limit_minutes into v_limit from public.assignment_exams e
    where e.assignment_id = v_submission.assignment_id;
  if v_limit is null then
    return query select 'not_exam'::text;
    return;
  end if;
  -- The minute after the limit only absorbs a slow connection: the time is up.
  if now() > v_submission.started_at + make_interval(mins => v_limit) then
    return query select 'past_due'::text;
    return;
  end if;
  update public.submissions s set paused_at = now() where s.id = p_submission_id;
  return query select 'paused'::text;
end;
$$;

-- Starts the clock again where it stopped. The revision moves because the finish times in the
-- draft move, so a tab that still holds the old clock is refused and reloads.
create function public.resume_attempt(p_user_id uuid, p_submission_id uuid)
returns table(status text)
language plpgsql security invoker set search_path = '' as $$
declare
  v_status text := public.check_open_attempt(p_user_id, p_submission_id);
  v_paused_at timestamptz;
  v_shift interval;
begin
  if v_status = 'open' then
    return query select 'not_paused'::text;
    return;
  end if;
  if v_status <> 'paused' then
    return query select v_status;
    return;
  end if;
  select s.paused_at into v_paused_at from public.submissions s where s.id = p_submission_id;
  -- Whole seconds, so adding it to a time never depends on the length of a day.
  v_shift := make_interval(secs => extract(epoch from (now() - v_paused_at)));
  perform set_config('reng.resume', 'on', true);
  update public.submissions s set
      started_at = s.started_at + v_shift,
      paused_at = null,
      paused_total = s.paused_total + v_shift,
      draft_revision = s.draft_revision + 1,
      last_saved_at = now(),
      draft_answers = case
        when jsonb_typeof(s.draft_answers -> 'finishedSections') = 'array' then
          jsonb_set(
            s.draft_answers, '{finishedSections}',
            coalesce((
              select jsonb_agg(
                to_jsonb(to_char(
                  (f.value::timestamptz + v_shift) at time zone 'UTC',
                  'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'
                )) order by f.position)
              from jsonb_array_elements_text(s.draft_answers -> 'finishedSections')
                with ordinality as f(value, position)
            ), '[]'::jsonb))
        else s.draft_answers
      end
    where s.id = p_submission_id;
  perform set_config('reng.resume', 'off', true);
  return query select 'resumed'::text;
end;
$$;

revoke all on function public.pause_attempt(uuid, uuid) from public, anon, authenticated;
revoke all on function public.resume_attempt(uuid, uuid) from public, anon, authenticated;
grant execute on function public.pause_attempt(uuid, uuid) to service_role;
grant execute on function public.resume_attempt(uuid, uuid) to service_role;

commit;
