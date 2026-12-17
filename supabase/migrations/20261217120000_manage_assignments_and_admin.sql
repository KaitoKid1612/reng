-- Teachers and operators manage what is already given from the site instead of by SQL
-- (17/12/2026): rename an assignment, move its deadline, reopen a closed one, and move it to the
-- trash and back. Operators also rename, archive and reopen classes, rename and lock accounts and
-- take a learner out of a class.
--
-- The trash is a status, 'deleted'. Every function that starts, saves or hands in work already
-- asks for 'published' (or 'closed'), so a trashed assignment takes no work without changing any
-- of them. Nothing is removed: attempts, answers and scores stay, and a restore brings the
-- assignment back in the state it was in. There is no permanent delete, because the project keeps
-- no backups.
--
-- The assignment guard still refuses every other change. manage_assignment and
-- update_assignment set reng.manage_assignment for their own statement, like reng.regrade.
begin;

alter table public.assignments
  add column deleted_at timestamptz,
  add column status_before_delete text
    check (status_before_delete in ('published', 'closed'));
alter table public.assignments drop constraint assignments_status_check;
alter table public.assignments
  add constraint assignments_status_check
    check (status in ('draft', 'published', 'closed', 'deleted')),
  add constraint assignments_trash_check check (
    (status = 'deleted') = (deleted_at is not null)
    and (status = 'deleted') = (status_before_delete is not null)
  );
create index assignments_trash_idx on public.assignments(deleted_at) where status = 'deleted';

-- A locked account cannot use the site; the server reads this with the profile on each request.
alter table public.profiles add column locked_at timestamptz;

create or replace function public.guard_assignment_change() returns trigger
language plpgsql set search_path = '' as $$
declare
  v_managed constant text[] := array['title', 'due_at', 'allow_late', 'status', 'deleted_at',
    'status_before_delete'];
begin
  if tg_op = 'DELETE' then
    if old.status <> 'draft' then
      raise exception 'reng:assignment_immutable';
    end if;
    return old;
  end if;
  if old.status = 'draft' then
    return new;
  end if;
  if coalesce(current_setting('reng.manage_assignment', true), '') = 'on'
    and new.status <> 'draft'
    and to_jsonb(new) - v_managed = to_jsonb(old) - v_managed then
    return new;
  end if;
  -- Outside those two functions only the title and closing may change, as before.
  if to_jsonb(new) - array['title', 'status'] <> to_jsonb(old) - array['title', 'status']
    or (new.status <> old.status and not (old.status = 'published' and new.status = 'closed'))
  then
    raise exception 'reng:assignment_immutable';
  end if;
  return new;
end;
$$;

-- 20261203090000 plus the one change a later deadline makes: work handed in before it is no longer
-- late. Nothing turns a submission late afterwards.
create or replace function public.guard_submission_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and old.status = 'submitted'
    and coalesce(current_setting('reng.regrade', true), '') = 'on'
    and to_jsonb(new) - array['score', 'passed'] = to_jsonb(old) - array['score', 'passed'] then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.status = 'submitted'
    and coalesce(current_setting('reng.manage_assignment', true), '') = 'on'
    and old.is_late and not new.is_late
    and to_jsonb(new) - 'is_late' = to_jsonb(old) - 'is_late' then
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

-- The class's teacher, while they may teach, or a platform admin.
create function public.can_manage_class(p_actor_id uuid, p_class_id uuid) returns boolean
language sql stable security invoker set search_path = '' as $$
  select public.is_platform_admin(p_actor_id) or exists (
    select 1 from public.classes c join public.profiles p on p.id = c.teacher_id
    where c.id = p_class_id and c.teacher_id = p_actor_id and p.role = 'teacher'
  );
$$;

-- Title, deadline and late work of an assignment already given. Questions, pass mark and attempts
-- stay fixed, because learners have answered against them.
create function public.update_assignment(
  p_actor_id uuid, p_assignment_id uuid, p_title text, p_due_at timestamptz, p_allow_late boolean
) returns text language plpgsql security invoker set search_path = '' as $$
declare
  v_assignment public.assignments%rowtype;
begin
  select a.* into v_assignment from public.assignments a
    where a.id = p_assignment_id and a.status in ('published', 'closed')
      and public.can_manage_class(p_actor_id, a.class_id)
    for update;
  if not found then
    raise exception 'reng:assignment_not_found';
  end if;
  if p_title is null or char_length(btrim(p_title)) not between 1 and 160 then
    raise exception 'reng:invalid_input';
  end if;
  -- Results that wait for the deadline need one.
  if p_due_at is null and v_assignment.feedback_policy = 'after_due' then
    raise exception 'reng:due_required';
  end if;
  if p_due_at is distinct from v_assignment.due_at and p_due_at <= now() then
    raise exception 'reng:due_in_past';
  end if;
  if (btrim(p_title), p_due_at, p_allow_late)
    is not distinct from (v_assignment.title, v_assignment.due_at, v_assignment.allow_late) then
    return 'unchanged';
  end if;
  perform set_config('reng.manage_assignment', 'on', true);
  update public.assignments a
    set title = btrim(p_title), due_at = p_due_at, allow_late = coalesce(p_allow_late, false)
    where a.id = p_assignment_id;
  if p_due_at is distinct from v_assignment.due_at then
    update public.submissions s set is_late = false
      where s.assignment_id = p_assignment_id and s.status = 'submitted' and s.is_late
        and (p_due_at is null or s.submitted_at <= p_due_at);
  end if;
  perform set_config('reng.manage_assignment', '', true);
  insert into public.audit_events(actor_id, action, resource_id)
    values (p_actor_id, 'assignment.updated', p_assignment_id::text);
  return 'updated';
end;
$$;

create function public.manage_assignment(
  p_actor_id uuid, p_assignment_id uuid, p_action text
) returns void language plpgsql security invoker set search_path = '' as $$
declare
  v_assignment public.assignments%rowtype;
begin
  select a.* into v_assignment from public.assignments a
    where a.id = p_assignment_id and a.status <> 'draft'
      and public.can_manage_class(p_actor_id, a.class_id)
    for update;
  if not found then
    raise exception 'reng:assignment_not_found';
  end if;
  perform set_config('reng.manage_assignment', 'on', true);
  if p_action = 'close' and v_assignment.status = 'published' then
    update public.assignments set status = 'closed' where id = p_assignment_id;
  elsif p_action = 'reopen' and v_assignment.status = 'closed' then
    update public.assignments set status = 'published' where id = p_assignment_id;
  elsif p_action = 'delete' and v_assignment.status in ('published', 'closed') then
    update public.assignments
      set status = 'deleted', deleted_at = now(), status_before_delete = v_assignment.status
      where id = p_assignment_id;
  elsif p_action = 'restore' and v_assignment.status = 'deleted' then
    update public.assignments
      set status = v_assignment.status_before_delete, deleted_at = null,
        status_before_delete = null
      where id = p_assignment_id;
  else
    -- Another tab or person got there first.
    raise exception 'reng:assignment_state_changed';
  end if;
  perform set_config('reng.manage_assignment', '', true);
  insert into public.audit_events(actor_id, action, resource_id)
    values (p_actor_id, 'assignment.' || p_action, p_assignment_id::text);
end;
$$;

-- 202610280006 without trashed assignments.
create or replace function public.class_listening_summary(p_class_id uuid)
returns table(user_id uuid, points_earned bigint, max_points bigint, listen_total bigint,
  answer_count bigint)
language sql stable security invoker set search_path = '' as $$
  with latest as (
    select distinct on (s.assignment_id, s.user_id) s.id, s.assignment_id, s.user_id
    from public.submissions s
    join public.assignments a on a.id = s.assignment_id
    where a.class_id = p_class_id and a.status <> 'deleted' and s.status = 'submitted'
    order by s.assignment_id, s.user_id, s.submitted_at desc, s.attempt_no desc
  )
  select l.user_id, sum(an.points_earned), sum((i.question_snapshot ->> 'points')::integer),
    sum(an.listen_count), count(*)
  from latest l
  join public.answers an on an.submission_id = l.id
  join public.assignment_items i
    on i.assignment_id = l.assignment_id and i.question_id = an.question_id
  where i.question_snapshot ->> 'type' in ('listen', 'dictation')
  group by l.user_id;
$$;

-- The questions behind a learner's mistake cards in one call: the review queue and the mistake
-- book used to read every assignment on its own, so a page grew slower with each daily set.
create function public.mistake_questions(p_cards jsonb)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'assignment_id', i.assignment_id, 'question_snapshot', i.question_snapshot
    )), '[]'::jsonb)
  from jsonb_to_recordset(p_cards) as card(assignment_id uuid, question_id text)
  join public.assignment_items i
    on i.assignment_id = card.assignment_id and i.question_id = card.question_id;
$$;

-- Vietnamese text without case, accents or đ, like normalizeSearch in lib/search-text.ts.
create function public.fold_search(p_text text) returns text
language sql immutable set search_path = '' as $$
  select replace(regexp_replace(normalize(normalize(lower(coalesce(p_text, '')), NFKC), NFD),
    U&'[\0300-\036F]', '', 'g'), 'đ', 'd');
$$;

-- True when every word of the query is somewhere in the text, so "nguyen n3" finds "N3 Nguyễn".
create function public.matches_search(p_text text, p_query text) returns boolean
language sql immutable set search_path = '' as $$
  select not exists (
    select 1 from regexp_split_to_table(public.fold_search(p_query), '\s+') as word
    where word <> '' and position(word in public.fold_search(p_text)) = 0
  );
$$;

create function public.admin_list_classes(
  p_admin_id uuid, p_query text, p_state text, p_limit integer, p_offset integer
) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_platform_admin(p_admin_id) then raise exception 'reng:not_found'; end if;
  return (
    with matched as (
      select c.id, c.name, c.active, c.self_study, c.join_code, c.created_at, c.teacher_id,
        p.full_name as teacher_name
      from public.classes c join public.profiles p on p.id = c.teacher_id
      where (p_state = 'all' or c.active = (p_state = 'active'))
        and public.matches_search(
          c.name || ' ' || c.join_code || ' ' || p.full_name, p_query)
    ), page as (
      select * from matched order by created_at desc, id limit p_limit offset p_offset
    )
    select jsonb_build_object(
      'total', (select count(*) from matched),
      'rows', coalesce((select jsonb_agg(jsonb_build_object(
        'id', page.id, 'name', page.name, 'active', page.active, 'self_study', page.self_study,
        'join_code', page.join_code, 'teacher_id', page.teacher_id,
        'teacher_name', page.teacher_name,
        'member_count', (select count(*) from public.enrollments e
          where e.class_id = page.id and e.left_at is null
            and (page.self_study or e.user_id <> page.teacher_id)),
        'lesson_count', (select count(*) from public.class_lessons l where l.class_id = page.id),
        'assignment_count', (select count(*) from public.assignments a
          where a.class_id = page.id and a.status in ('published', 'closed')),
        'last_submitted_at', (select max(s.submitted_at) from public.submissions s
          join public.assignments a on a.id = s.assignment_id where a.class_id = page.id)
      ) order by page.created_at desc, page.id) from page), '[]'::jsonb))
  );
end;
$$;

create function public.admin_list_assignments(
  p_admin_id uuid, p_query text, p_state text, p_class_id uuid, p_limit integer, p_offset integer
) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_platform_admin(p_admin_id) then raise exception 'reng:not_found'; end if;
  return (
    with matched as (
      select a.id, a.title, a.mode, a.status, a.due_at, a.allow_late, a.feedback_policy,
        a.published_at, a.deleted_at, a.class_id, c.name as class_name,
        p.full_name as teacher_name
      from public.assignments a
      join public.classes c on c.id = a.class_id
      join public.profiles p on p.id = c.teacher_id
      where (case when p_state = 'all' then a.status in ('published', 'closed')
          else a.status = p_state and a.status <> 'draft' end)
        and (p_class_id is null or a.class_id = p_class_id)
        and public.matches_search(
          a.title || ' ' || c.name || ' ' || p.full_name, p_query)
    ), page as (
      select * from matched
      order by coalesce(deleted_at, published_at) desc, id limit p_limit offset p_offset
    )
    select jsonb_build_object(
      'total', (select count(*) from matched),
      'rows', coalesce((select jsonb_agg(to_jsonb(page) || jsonb_build_object(
        'submitted_count', (select count(distinct s.user_id) from public.submissions s
          where s.assignment_id = page.id and s.status = 'submitted'),
        'open_count', (select count(*) from public.submissions s
          where s.assignment_id = page.id and s.status = 'in_progress')
      ) order by coalesce(page.deleted_at, page.published_at) desc, page.id) from page),
        '[]'::jsonb))
  );
end;
$$;

create function public.admin_list_accounts(
  p_admin_id uuid, p_query text, p_kind text, p_limit integer, p_offset integer
) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_platform_admin(p_admin_id) then raise exception 'reng:not_found'; end if;
  return (
    with matched as (
      select p.id, p.full_name, coalesce(u.email, '') as email, p.role, p.created_at, p.locked_at,
        public.is_platform_admin(p.id) as is_admin
      from public.profiles p left join auth.users u on u.id = p.id
      where p.deleted_at is null
        and (p_kind = 'all' or (p_kind = 'locked' and p.locked_at is not null)
          or p.role = p_kind)
        and public.matches_search(
          p.full_name || ' ' || coalesce(u.email, ''), p_query)
    ), page as (
      select * from matched order by created_at desc, id limit p_limit offset p_offset
    )
    select jsonb_build_object(
      'total', (select count(*) from matched),
      'rows', coalesce((select jsonb_agg(to_jsonb(page) || jsonb_build_object(
        'class_count', (select count(*) from public.enrollments e
          where e.user_id = page.id and e.left_at is null),
        'taught_count', (select count(*) from public.classes c where c.teacher_id = page.id),
        'last_active_at', greatest(
          (select max(s.submitted_at) from public.submissions s where s.user_id = page.id),
          (select max(r.reviewed_at) from public.review_events r where r.user_id = page.id))
      ) order by page.created_at desc, page.id) from page), '[]'::jsonb))
  );
end;
$$;

create function public.admin_update_class(
  p_admin_id uuid, p_class_id uuid, p_name text, p_active boolean
) returns void language plpgsql security invoker set search_path = '' as $$
declare
  v_class public.classes%rowtype;
begin
  if not public.is_platform_admin(p_admin_id) then raise exception 'reng:not_found'; end if;
  if p_name is null or char_length(btrim(p_name)) not between 1 and 120 or p_active is null then
    raise exception 'reng:invalid_input';
  end if;
  select c.* into v_class from public.classes c where c.id = p_class_id for update;
  if not found then raise exception 'reng:class_not_found'; end if;
  -- The revision moves on, so a settings form the teacher has open does not undo this.
  update public.classes set name = btrim(p_name), active = p_active, revision = revision + 1
    where id = p_class_id;
  if v_class.name is distinct from btrim(p_name) then
    insert into public.audit_events(actor_id, action, resource_id)
      values (p_admin_id, 'admin.class.renamed', p_class_id::text);
  end if;
  if v_class.active is distinct from p_active then
    insert into public.audit_events(actor_id, action, resource_id)
      values (p_admin_id, case when p_active then 'admin.class.reopened'
        else 'admin.class.archived' end, p_class_id::text);
  end if;
end;
$$;

-- The same as a teacher taking a learner out: scores stay, and the class code lets them back in.
create function public.admin_remove_student(p_admin_id uuid, p_class_id uuid, p_user_id uuid)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not public.is_platform_admin(p_admin_id) then raise exception 'reng:not_found'; end if;
  update public.enrollments e set left_at = now()
    from public.classes c
    where c.id = e.class_id and not c.self_study
      and e.class_id = p_class_id and e.user_id = p_user_id and e.left_at is null;
  if not found then raise exception 'reng:not_member'; end if;
  insert into public.audit_events(actor_id, action, resource_id)
    values (p_admin_id, 'admin.student.removed', p_user_id::text);
end;
$$;

create function public.admin_rename_account(p_admin_id uuid, p_user_id uuid, p_name text)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not public.is_platform_admin(p_admin_id) then raise exception 'reng:not_found'; end if;
  if p_name is null or char_length(btrim(p_name)) not between 1 and 80 then
    raise exception 'reng:invalid_input';
  end if;
  update public.profiles set full_name = btrim(p_name)
    where id = p_user_id and deleted_at is null;
  if not found then raise exception 'reng:not_found'; end if;
  insert into public.audit_events(actor_id, action, resource_id)
    values (p_admin_id, 'admin.account.renamed', p_user_id::text);
end;
$$;

-- An admin cannot be locked, so nobody locks the last one out.
create function public.admin_set_account_lock(p_admin_id uuid, p_user_id uuid, p_locked boolean)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not public.is_platform_admin(p_admin_id) then raise exception 'reng:not_found'; end if;
  if public.is_platform_admin(p_user_id) then raise exception 'reng:admin_account'; end if;
  update public.profiles set locked_at = case when p_locked then coalesce(locked_at, now()) end
    where id = p_user_id and deleted_at is null;
  if not found then raise exception 'reng:not_found'; end if;
  insert into public.audit_events(actor_id, action, resource_id)
    values (p_admin_id, case when p_locked then 'admin.account.locked'
      else 'admin.account.unlocked' end, p_user_id::text);
end;
$$;

do $$
declare
  v_signature text;
begin
  foreach v_signature in array array[
    'can_manage_class(uuid, uuid)',
    'update_assignment(uuid, uuid, text, timestamptz, boolean)',
    'manage_assignment(uuid, uuid, text)',
    'mistake_questions(jsonb)',
    'fold_search(text)',
    'matches_search(text, text)',
    'admin_list_classes(uuid, text, text, integer, integer)',
    'admin_list_assignments(uuid, text, text, uuid, integer, integer)',
    'admin_list_accounts(uuid, text, text, integer, integer)',
    'admin_update_class(uuid, uuid, text, boolean)',
    'admin_remove_student(uuid, uuid, uuid)',
    'admin_rename_account(uuid, uuid, text)',
    'admin_set_account_lock(uuid, uuid, boolean)'
  ] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', v_signature);
    execute format('grant execute on function public.%s to service_role', v_signature);
  end loop;
end;
$$;

commit;
