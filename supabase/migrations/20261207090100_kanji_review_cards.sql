-- Kanji flashcards (/jlpt-kanji/<level>/cards): a learner's first rating of a kanji starts its
-- card, as a first rating of a lesson's word does. The card is srs_cards item_type 'kanji',
-- source_id 'jlpt-kanji-<level>', item_id the character; srs_cards already accepted the type.
-- Only the check that refused a new card of any type but 'vocab' changes; mistake cards are still
-- made only by graded work.
begin;

create or replace function public.record_review(
  p_user_id uuid, p_item_type text, p_source_id text, p_item_id text, p_request_id uuid,
  p_expected_revision integer, p_rating integer, p_is_correct boolean, p_state jsonb,
  p_due timestamptz, p_correct_streak integer, p_resolved boolean, p_scheduler_version text
) returns table(status text, revision integer)
language plpgsql security invoker set search_path = '' as $$
declare
  v_event_user uuid;
  v_revision integer;
  v_exists boolean := false;
begin
  -- A learner's reviews are applied one at a time so retries are recognized reliably.
  perform pg_advisory_xact_lock(hashtextextended('review:' || p_user_id::text, 0));
  select e.user_id into v_event_user from public.review_events e where e.request_id = p_request_id;
  if v_event_user is not null then
    if v_event_user <> p_user_id then
      raise exception 'reng:request_conflict';
    end if;
    select c.revision into v_revision from public.srs_cards c
      where c.user_id = p_user_id and c.item_type = p_item_type
        and c.source_id = p_source_id and c.item_id = p_item_id;
    return query select 'duplicate'::text, v_revision;
    return;
  end if;
  select true, c.revision into v_exists, v_revision from public.srs_cards c
    where c.user_id = p_user_id and c.item_type = p_item_type
      and c.source_id = p_source_id and c.item_id = p_item_id
    for update;
  if not coalesce(v_exists, false) then
    if p_expected_revision is not null or p_item_type not in ('vocab', 'kanji') then
      return query select 'not_found'::text, null::integer;
      return;
    end if;
    insert into public.srs_cards(user_id, item_type, source_id, item_id, scheduler_version,
        scheduler_state, due, correct_streak)
      values (p_user_id, p_item_type, p_source_id, p_item_id, p_scheduler_version, p_state,
        p_due, p_correct_streak)
      returning srs_cards.revision into v_revision;
  else
    if p_expected_revision is distinct from v_revision then
      return query select 'conflict'::text, v_revision;
      return;
    end if;
    update public.srs_cards c set scheduler_version = p_scheduler_version,
        scheduler_state = p_state, due = p_due, correct_streak = p_correct_streak,
        resolved_at = case when p_resolved then coalesce(c.resolved_at, now()) else null end,
        revision = c.revision + 1, updated_at = now()
      where c.user_id = p_user_id and c.item_type = p_item_type
        and c.source_id = p_source_id and c.item_id = p_item_id
      returning c.revision into v_revision;
  end if;
  insert into public.review_events(user_id, item_type, source_id, item_id, rating, is_correct, request_id)
    values (p_user_id, p_item_type, p_source_id, p_item_id, p_rating, p_is_correct, p_request_id);
  return query select 'recorded'::text, v_revision;
end;
$$;

commit;
