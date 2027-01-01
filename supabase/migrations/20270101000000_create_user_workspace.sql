-- Study System remote workspace storage.
-- Browser clients must use only the anon/publishable key.
create table if not exists public.user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  schema_version integer not null default 2 check (schema_version >= 1),
  revision bigint not null default 1 check (revision >= 1),
  updated_at timestamptz not null default now(),
  constraint user_data_payload_is_object check (jsonb_typeof(data) = 'object')
);

alter table public.user_data enable row level security;
alter table public.user_data force row level security;
revoke all on table public.user_data from anon;
grant select, insert, update on table public.user_data to authenticated;

drop policy if exists "Users can read their own workspace" on public.user_data;
create policy "Users can read their own workspace" on public.user_data for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can create their own workspace" on public.user_data;
create policy "Users can create their own workspace" on public.user_data for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can update their own workspace" on public.user_data;
create policy "Users can update their own workspace" on public.user_data for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.save_user_workspace(p_data jsonb, p_schema_version integer, p_expected_revision bigint)
returns table (new_revision bigint, new_updated_at timestamptz)
language plpgsql security invoker set search_path = '' as $$
declare
  v_user_id uuid := auth.uid();
  v_revision bigint;
  v_updated_at timestamptz;
begin
  if v_user_id is null then raise exception 'Authentication required' using errcode = '28000'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'Workspace payload must be a JSON object' using errcode = '22023'; end if;
  if p_schema_version < 1 then raise exception 'Unsupported workspace schema version' using errcode = '22023'; end if;
  if p_expected_revision = 0 then
    insert into public.user_data (user_id, data, schema_version, revision) values (v_user_id, p_data, p_schema_version, 1)
    on conflict (user_id) do nothing returning revision, updated_at into v_revision, v_updated_at;
  else
    update public.user_data set data = p_data, schema_version = p_schema_version, revision = public.user_data.revision + 1, updated_at = now()
    where user_id = v_user_id and revision = p_expected_revision returning revision, updated_at into v_revision, v_updated_at;
  end if;
  if v_revision is null then raise exception 'Workspace revision conflict; reload before saving' using errcode = '40001'; end if;
  return query select v_revision, v_updated_at;
end;
$$;
revoke all on function public.save_user_workspace(jsonb, integer, bigint) from public;
grant execute on function public.save_user_workspace(jsonb, integer, bigint) to authenticated;
