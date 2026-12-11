-- A repeated mistake reopens the earlier card only when it is the same question. Before, the
-- trigger of 20261125084314 compared the lesson and question ID alone, but a teacher's own test
-- numbers its questions t1, t2… in every test: missing t1 of a second test on the same lesson
-- reopened the first test's t1 card, and the question actually missed never reached review.
-- Two mistakes are the same question when their snapshots match apart from what a teacher may
-- correct afterwards (accepted answers, explanation, points, tags). Cards already in the table are
-- left as they are.
create or replace function public.merge_repeated_mistake() returns trigger
language plpgsql set search_path = '' as $$
declare
  v_lesson_id text;
  v_question jsonb;
  v_existing record;
begin
  if new.item_type <> 'mistake' or new.due > now() then
    return new;
  end if;
  -- A retake of the same assignment keeps its own card (the insert's conflict update resets it).
  if exists (
    select 1 from public.srs_cards c
    where c.user_id = new.user_id and c.item_type = 'mistake' and c.source_id = new.source_id
      and c.item_id = new.item_id
  ) then
    return new;
  end if;
  select a.lesson_id into v_lesson_id from public.assignments a where a.id::text = new.source_id;
  if v_lesson_id is null then
    return new;
  end if;
  select i.question_snapshot - 'answer' - 'explain' - 'points' - 'tags' into v_question
    from public.assignment_items i
    where i.assignment_id::text = new.source_id and i.question_id = new.item_id;
  if v_question is null then
    return new;
  end if;
  select c.source_id into v_existing
    from public.srs_cards c
    join public.assignments a on a.id::text = c.source_id
    join public.assignment_items i on i.assignment_id = a.id and i.question_id = c.item_id
    where c.user_id = new.user_id and c.item_type = 'mistake' and c.item_id = new.item_id
      and a.lesson_id = v_lesson_id
      and i.question_snapshot - 'answer' - 'explain' - 'points' - 'tags' = v_question
    order by c.resolved_at is null desc, c.updated_at desc
    limit 1;
  if not found then
    return new;
  end if;
  update public.srs_cards set correct_streak = 0, resolved_at = null, due = new.due,
      revision = revision + 1, updated_at = now()
    where user_id = new.user_id and item_type = 'mistake' and source_id = v_existing.source_id
      and item_id = new.item_id;
  return null;
end;
$$;

revoke all on function public.merge_repeated_mistake() from public, anon, authenticated;
