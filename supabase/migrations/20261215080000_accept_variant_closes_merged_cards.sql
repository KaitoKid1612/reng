-- Accepting an answer closes a mistake card only once every set the card gathers is right.
-- Since 20261125084314 a question missed again on another set of the same lesson reopens the
-- earlier card instead of adding one, but accept_answer_variant (202611030001) still looked only
-- at the set the teacher accepted on: a learner who missed the question on two sets had the card
-- closed by an acceptance on the first, while the second answer stayed wrong; an acceptance on
-- the second never reached the card kept on the first. The function is unchanged otherwise.
begin;

create or replace function public.accept_answer_variant(
  p_teacher_id uuid, p_assignment_id uuid, p_question_id text, p_variant text,
  p_submission_ids uuid[]
) returns integer language plpgsql security invoker set search_path = '' as $$
declare
  v_assignment public.assignments%rowtype;
  v_snapshot jsonb;
  v_variant text := btrim(coalesce(p_variant, ''));
  v_submissions uuid[];
  v_regraded integer;
  v_from_bank boolean;
  v_scope uuid[];
begin
  select a.* into v_assignment from public.assignments a
    join public.classes c on c.id = a.class_id
    where a.id = p_assignment_id and c.teacher_id = p_teacher_id and a.status <> 'draft';
  if not found then
    raise exception 'reng:not_found';
  end if;
  select i.question_snapshot into v_snapshot from public.assignment_items i
    where i.assignment_id = p_assignment_id and i.question_id = p_question_id
    for update;
  if not found then
    raise exception 'reng:not_found';
  end if;
  if not (v_snapshot ->> 'type' in ('fill', 'dictation')
      or (v_snapshot ->> 'type' = 'listen' and v_snapshot ->> 'responseType' = 'fill'))
    or char_length(v_variant) not between 1 and 200 then
    raise exception 'reng:invalid_input';
  end if;
  perform set_config('reng.regrade', 'on', true);
  if not ((v_snapshot -> 'answer') ? v_variant) then
    v_snapshot := jsonb_set(v_snapshot, '{answer}', (v_snapshot -> 'answer') || to_jsonb(v_variant));
    update public.assignment_items i set question_snapshot = v_snapshot
      where i.assignment_id = p_assignment_id and i.question_id = p_question_id;
  end if;
  -- Practice questions come from the lesson; test questions are private to their assignment.
  if v_assignment.mode = 'practice' then
    insert into public.answer_variants(lesson_id, question_id, prompt, variant, accepted_by,
        source_assignment_id)
      values (v_assignment.lesson_id, p_question_id, v_snapshot ->> 'prompt', v_variant,
        p_teacher_id, p_assignment_id)
      on conflict do nothing;
  end if;
  select coalesce(array_agg(s.id), '{}') into v_submissions from public.submissions s
    where s.id = any(coalesce(p_submission_ids, '{}')) and s.assignment_id = p_assignment_id
      and s.status = 'submitted';
  update public.answers an set is_correct = true,
      points_earned = (v_snapshot ->> 'points')::integer
    where an.submission_id = any(v_submissions) and an.question_id = p_question_id
      and not an.is_correct;
  get diagnostics v_regraded = row_count;
  update public.submissions s set
      score = totals.score,
      passed = totals.score * 100 >= v_assignment.pass_score * s.max_score
    from (
      select an.submission_id, sum(an.points_earned)::integer as score
      from public.answers an where an.submission_id = any(v_submissions)
      group by an.submission_id
    ) totals
    where s.id = totals.submission_id and s.score is distinct from totals.score;
  -- The sets one mistake card gathers (merge_repeated_mistake, 20261211031931): this one, every
  -- practice set or mock exam of the lesson when this question comes from its bank, and any set
  -- of the lesson asking the very same question.
  v_from_bank := v_assignment.mode = 'practice'
    or exists (select 1 from public.assignment_exams e where e.assignment_id = p_assignment_id);
  select coalesce(array_agg(a.id), '{}') into v_scope from public.assignments a
    where a.lesson_id = v_assignment.lesson_id and a.status <> 'draft'
      and (
        a.id = p_assignment_id
        or (
          v_from_bank
          and (
            a.mode = 'practice'
            or exists (select 1 from public.assignment_exams e where e.assignment_id = a.id)
          )
        )
        or exists (
          select 1 from public.assignment_items i
          where i.assignment_id = a.id and i.question_id = p_question_id
            and i.question_snapshot - 'answer' - 'explain' - 'points' - 'tags'
              = v_snapshot - 'answer' - 'explain' - 'points' - 'tags'
        )
      );
  -- A mistake card closes once none of the learner's attempts on those sets still has this
  -- question wrong. Before, only this set's attempts were checked, so accepting an answer here
  -- closed a card that still held the same question missed on another set of the lesson.
  update public.srs_cards c set resolved_at = now(), revision = c.revision + 1, updated_at = now()
    where c.item_type = 'mistake' and c.source_id = any(v_scope::text[])
      and c.item_id = p_question_id and c.resolved_at is null
      and c.user_id in (select s.user_id from public.submissions s where s.id = any(v_submissions))
      and not exists (
        select 1 from public.answers an
        join public.submissions s on s.id = an.submission_id
        where s.assignment_id = any(v_scope) and s.user_id = c.user_id
          and s.status = 'submitted' and an.question_id = p_question_id and not an.is_correct
      );
  insert into public.audit_events(actor_id, action, resource_id)
    values (p_teacher_id, 'answer.variant_accepted', p_assignment_id::text || ':' || p_question_id);
  return v_regraded;
end;
$$;
revoke all on function public.accept_answer_variant(uuid, uuid, text, text, uuid[]) from public, anon, authenticated;
grant execute on function public.accept_answer_variant(uuid, uuid, text, text, uuid[]) to service_role;

commit;
