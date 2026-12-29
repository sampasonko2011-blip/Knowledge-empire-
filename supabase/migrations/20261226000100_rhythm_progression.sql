-- Rhythm Engine progression backend (practice evidence only; no academy mastery).
create table if not exists public.rhythm_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  unlocked_level smallint not null default 1 check (unlocked_level between 1 and 3),
  streak_challenge_id text,
  consecutive_exact smallint not null default 0 check (consecutive_exact between 0 and 2),
  updated_at timestamptz not null default now()
);

create table if not exists public.rhythm_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  idempotency_key uuid not null,
  challenge_id text not null check (challenge_id in ('steady-pulse','offbeat-builder','syncopation-shift')),
  selected_steps integer[] not null,
  score smallint not null check (score between 0 and 100),
  exact_match boolean not null,
  assistance_used boolean not null,
  created_at timestamptz not null default now(),
  unique (user_id, idempotency_key)
);

create table if not exists public.rhythm_assistance_marks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_id text not null check (challenge_id in ('steady-pulse','offbeat-builder','syncopation-shift')),
  created_at timestamptz not null default now()
);

alter table public.rhythm_progress enable row level security;
alter table public.rhythm_attempts enable row level security;
alter table public.rhythm_assistance_marks enable row level security;

drop policy if exists "learners read own rhythm progress" on public.rhythm_progress;
create policy "learners read own rhythm progress"
  on public.rhythm_progress for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "learners read own rhythm attempts" on public.rhythm_attempts;
create policy "learners read own rhythm attempts"
  on public.rhythm_attempts for select to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.rhythm_progress, public.rhythm_attempts, public.rhythm_assistance_marks from anon, authenticated;
grant select on public.rhythm_progress, public.rhythm_attempts to authenticated;

create or replace function public.mark_rhythm_assistance(p_challenge_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then raise exception 'authentication_required' using errcode = '28000'; end if;
  if p_challenge_id not in ('steady-pulse','offbeat-builder','syncopation-shift') then
    raise exception 'invalid_challenge' using errcode = '22023';
  end if;
  insert into public.rhythm_assistance_marks(user_id, challenge_id)
  values (v_user_id, p_challenge_id);
end;
$$;

create or replace function public.record_rhythm_attempt(
  p_idempotency_key uuid,
  p_challenge_id text,
  p_selected_steps integer[]
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_level smallint;
  v_expected integer[];
  v_sorted integer[];
  v_hits integer;
  v_score smallint;
  v_exact boolean;
  v_assisted boolean;
  v_progress public.rhythm_progress%rowtype;
  v_existing public.rhythm_attempts%rowtype;
begin
  if v_user_id is null then raise exception 'authentication_required' using errcode = '28000'; end if;
  if p_idempotency_key is null then raise exception 'idempotency_key_required' using errcode = '22023'; end if;

  select * into v_existing from public.rhythm_attempts
  where user_id = v_user_id and idempotency_key = p_idempotency_key;
  if found then
    select * into v_progress from public.rhythm_progress where user_id = v_user_id;
    return jsonb_build_object('status','duplicate','score',v_existing.score,
      'exact',v_existing.exact_match,'assisted',v_existing.assistance_used,
      'unlocked_level',coalesce(v_progress.unlocked_level,1));
  end if;

  v_level := case p_challenge_id
    when 'steady-pulse' then 1
    when 'offbeat-builder' then 2
    when 'syncopation-shift' then 3
    else null end;
  if v_level is null then raise exception 'invalid_challenge' using errcode = '22023'; end if;

  v_expected := case p_challenge_id
    when 'steady-pulse' then array[0,4,8,12]
    when 'offbeat-builder' then array[0,3,4,8,11,12]
    when 'syncopation-shift' then array[0,2,5,7,8,11,14]
  end;

  if p_selected_steps is null
    or cardinality(p_selected_steps) > 16
    or exists (select 1 from unnest(p_selected_steps) s where s < 0 or s > 15)
    or cardinality(p_selected_steps) <> (select count(distinct s) from unnest(p_selected_steps) s)
  then raise exception 'invalid_steps' using errcode = '22023'; end if;

  select coalesce(array_agg(s order by s), array[]::integer[])
    into v_sorted from unnest(p_selected_steps) s;
  select count(*) into v_hits from unnest(v_sorted) s where s = any(v_expected);
  v_exact := v_sorted = v_expected;
  v_score := case when cardinality(v_expected) + cardinality(v_sorted) = 0 then 100
    else round((200.0 * v_hits) / (cardinality(v_expected) + cardinality(v_sorted)))::smallint end;

  insert into public.rhythm_progress(user_id) values (v_user_id)
    on conflict (user_id) do nothing;
  select * into v_progress from public.rhythm_progress where user_id = v_user_id for update;

  if v_level > v_progress.unlocked_level then
    return jsonb_build_object('status','locked','unlocked_level',v_progress.unlocked_level);
  end if;

  v_assisted := exists (
    select 1 from public.rhythm_assistance_marks
    where user_id = v_user_id and challenge_id = p_challenge_id
  );
  delete from public.rhythm_assistance_marks
    where user_id = v_user_id and challenge_id = p_challenge_id;

  insert into public.rhythm_attempts(user_id,idempotency_key,challenge_id,selected_steps,score,exact_match,assistance_used)
  values (v_user_id,p_idempotency_key,p_challenge_id,v_sorted,v_score,v_exact,v_assisted);

  if v_exact and not v_assisted then
    if v_progress.streak_challenge_id = p_challenge_id then
      v_progress.consecutive_exact := least(2, v_progress.consecutive_exact + 1);
    else
      v_progress.streak_challenge_id := p_challenge_id;
      v_progress.consecutive_exact := 1;
    end if;
    if v_progress.consecutive_exact >= 2 and v_level = v_progress.unlocked_level and v_level < 3 then
      v_progress.unlocked_level := v_level + 1;
      v_progress.consecutive_exact := 0;
      v_progress.streak_challenge_id := null;
    end if;
  else
    v_progress.consecutive_exact := 0;
    v_progress.streak_challenge_id := null;
  end if;

  v_progress.updated_at := now();
  update public.rhythm_progress set
    unlocked_level = v_progress.unlocked_level,
    streak_challenge_id = v_progress.streak_challenge_id,
    consecutive_exact = v_progress.consecutive_exact,
    updated_at = v_progress.updated_at
  where user_id = v_user_id;

  return jsonb_build_object('status','recorded','score',v_score,'exact',v_exact,
    'assisted',v_assisted,'unlocked_level',v_progress.unlocked_level,
    'consecutive_exact',v_progress.consecutive_exact);
end;
$$;

revoke all on function public.mark_rhythm_assistance(text) from public, anon;
revoke all on function public.record_rhythm_attempt(uuid,text,integer[]) from public, anon;
grant execute on function public.mark_rhythm_assistance(text) to authenticated;
grant execute on function public.record_rhythm_attempt(uuid,text,integer[]) to authenticated;
