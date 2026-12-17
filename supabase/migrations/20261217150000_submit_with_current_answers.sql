-- A learner handing in while the teacher accepts an equivalent answer (accept_answer_variant)
-- could keep the wrong mark for good: the server grades with the answers it read a moment before,
-- and the teacher's regrading lists only attempts already handed in.
--
-- The server now says how many answers each typed question had when it graded ("answer_count" in
-- p_results). Answers are only ever added (guard_assignment_items), so a smaller count means the
-- grades are out of date: the attempt stays open, "answers_changed" comes back and the server
-- grades again. Results without the count are stored as before, so the app and this migration can
-- be deployed in either order. No stored row changes.
begin;

create function public.was_graded_before_answer(p_assignment_id uuid, p_results jsonb)
returns boolean
language sql stable security invoker set search_path = '' as $$
  select jsonb_typeof(p_results) = 'array' and exists (
    select 1 from jsonb_array_elements(p_results) r
    join public.assignment_items i
      on i.assignment_id = p_assignment_id and i.question_id = r.value ->> 'question_id'
    where jsonb_typeof(r.value -> 'answer_count') = 'number'
      and jsonb_typeof(i.question_snapshot -> 'answer') = 'array'
      and (r.value ->> 'answer_count')::numeric
        < jsonb_array_length(i.question_snapshot -> 'answer')
  );
$$;
revoke all on function public.was_graded_before_answer(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.was_graded_before_answer(uuid, jsonb) to service_role;

-- As in 202610280006, refusing grades older than the accepted answers.
create or replace function public.submit_attempt(
  p_user_id uuid, p_submission_id uuid, p_expected_revision integer, p_draft jsonb,
  p_results jsonb, p_score integer, p_max_score integer, p_mistake_state jsonb,
  p_scheduler_version text
) returns table(status text)
language plpgsql security invoker set search_path = '' as $$
declare
  v_status text := public.check_open_attempt(p_user_id, p_submission_id);
  v_submission public.submissions%rowtype;
  v_assignment public.assignments%rowtype;
  v_item_count integer;
  v_mistake_due timestamptz;
begin
  if v_status = 'submitted' then
    return query select 'already_submitted'::text;
    return;
  end if;
  if v_status <> 'open' then
    return query select v_status;
    return;
  end if;
  select s.* into v_submission from public.submissions s where s.id = p_submission_id;
  select a.* into v_assignment from public.assignments a where a.id = v_submission.assignment_id;
  if v_submission.draft_revision <> p_expected_revision then
    return query select 'conflict'::text;
    return;
  end if;
  -- The share lock waits for an answer being accepted, and holds the next one back until this
  -- attempt is handed in: the regrading then finds it.
  perform 1 from public.assignment_items i where i.assignment_id = v_assignment.id
    order by i.question_id for share;
  if public.was_graded_before_answer(v_assignment.id, p_results) then
    return query select 'answers_changed'::text;
    return;
  end if;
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
        -- Listens are client observations (docs/07): bounded, whole and only for audio questions.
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
  update public.submissions s set status = 'submitted', draft_answers = p_draft,
      score = p_score, max_score = p_max_score,
      passed = p_score * 100 >= v_assignment.pass_score * p_max_score,
      is_late = v_assignment.due_at is not null and now() > v_assignment.due_at,
      submitted_at = now(), last_saved_at = now()
    where s.id = p_submission_id;
  -- Test mistakes stay hidden until answers may be shown.
  v_mistake_due := case
    when v_assignment.feedback_policy = 'after_due' then greatest(now(), v_assignment.due_at)
    else now()
  end;
  insert into public.srs_cards(user_id, item_type, source_id, item_id, scheduler_version,
      scheduler_state, due)
    select p_user_id, 'mistake', v_assignment.id::text, r.value ->> 'question_id',
      p_scheduler_version, p_mistake_state, v_mistake_due
    from jsonb_array_elements(p_results) r
    where not (r.value ->> 'is_correct')::boolean
    on conflict (user_id, item_type, source_id, item_id) do update
      set correct_streak = 0, resolved_at = null, due = excluded.due,
        revision = public.srs_cards.revision + 1, updated_at = now();
  return query select 'submitted'::text;
end;
$$;

-- As in 20261203090000, refusing grades older than the accepted answers.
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
  -- The share lock waits for an answer being accepted, and holds the next one back until this
  -- attempt is handed in: the regrading then finds it.
  perform 1 from public.assignment_items i where i.assignment_id = v_assignment.id
    order by i.question_id for share;
  if public.was_graded_before_answer(v_assignment.id, p_results) then
    return query select 'answers_changed'::text;
    return;
  end if;
  -- The same result checks as submit_attempt.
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

commit;
