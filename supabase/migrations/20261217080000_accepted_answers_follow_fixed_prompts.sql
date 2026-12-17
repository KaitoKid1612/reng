-- An answer accepted on a practice set reaches later practice even when the wording of that set
-- was fixed after it was given (fix_assignment_question, or furigana added to a whole daily set).
-- answer_variants (202611030001) kept only the fixed prompt, while later practice looks answers
-- up by the lesson's own prompt, so the answer was lost although the page said it would apply.
--
-- Three changes:
-- - accepting keeps the answer under both wordings;
-- - prompts are compared without furigana marks, as a reading aid does not change the question;
-- - the prompt joins the key: after a question was rewritten in the lesson, accepting the same
--   answer again was dropped as a duplicate of the one accepted for the old wording.
-- Answers already accepted gain a row for their lesson's wording; no row is changed or removed.
begin;

alter table public.answer_variants drop constraint answer_variants_pkey;
alter table public.answer_variants add column id uuid primary key default gen_random_uuid();
-- A prompt can be longer than an index row allows, so its hash stands in for it.
create unique index answer_variants_by_question
  on public.answer_variants(lesson_id, question_id, variant, md5(prompt));

insert into public.answer_variants(lesson_id, question_id, prompt, variant, accepted_by,
    source_assignment_id, accepted_at)
  select av.lesson_id, av.question_id, question.value ->> 'prompt', av.variant, av.accepted_by,
      av.source_assignment_id, av.accepted_at
    from public.answer_variants av
    join public.assignments a on a.id = av.source_assignment_id
    join public.lesson_versions v on v.id = a.lesson_version_id
    cross join lateral jsonb_array_elements(v.content -> 'questions') question
    where question.value ->> 'id' = av.question_id
      and question.value ->> 'prompt' is distinct from av.prompt
  on conflict do nothing;

create or replace function public.with_answer_variants(p_lesson_id text, p_question jsonb) returns jsonb
language sql stable set search_path = '' as $$
  select case
    when (p_question ->> 'type' in ('fill', 'dictation')
        or (p_question ->> 'type' = 'listen' and p_question ->> 'responseType' = 'fill'))
      and jsonb_typeof(p_question -> 'answer') = 'array'
    then jsonb_set(p_question, '{answer}', (p_question -> 'answer') || coalesce((
      select jsonb_agg(accepted.variant order by accepted.first_at, accepted.variant)
      from (
        select v.variant, min(v.accepted_at) as first_at
        from public.answer_variants v
        where v.lesson_id = p_lesson_id and v.question_id = p_question ->> 'id'
          and public.strip_furigana(v.prompt) = public.strip_furigana(p_question ->> 'prompt')
          and not ((p_question -> 'answer') ? v.variant)
        group by v.variant
      ) accepted
    ), '[]'::jsonb))
    else p_question
  end;
$$;
revoke all on function public.with_answer_variants(text, jsonb) from public, anon, authenticated;
grant execute on function public.with_answer_variants(text, jsonb) to service_role;

-- As in 20261215080000, keeping the lesson's wording beside the set's.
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
  -- Practice questions come from the lesson; test questions are private to their assignment. The
  -- prompt is kept as this set shows it and as the lesson's version asks it: a teacher may have
  -- fixed the wording of this set only, and later practice starts from the lesson again.
  if v_assignment.mode = 'practice' then
    insert into public.answer_variants(lesson_id, question_id, prompt, variant, accepted_by,
        source_assignment_id)
      select v_assignment.lesson_id, p_question_id, wording.prompt, v_variant,
          p_teacher_id, p_assignment_id
        from (
          select v_snapshot ->> 'prompt' as prompt
          union
          select question.value ->> 'prompt'
            from public.lesson_versions v
            cross join lateral jsonb_array_elements(v.content -> 'questions') question
            where v.id = v_assignment.lesson_version_id
              and question.value ->> 'id' = p_question_id
        ) wording
        where wording.prompt is not null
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
