create table if not exists public.exness_claims (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  token text not null unique default replace(gen_random_uuid()::text,'-',''),
  chat_id bigint,
  account_number text,
  screenshot_file_id text,
  status text not null default 'new' check (status in ('new','await_account','await_shot','pending','approved','rejected','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz
);
create index if not exists exness_claims_chat on public.exness_claims(chat_id, status);
-- one Exness account can have only one open request at a time
create unique index if not exists exness_claims_one_pending on public.exness_claims(account_number) where status = 'pending';
alter table public.exness_claims enable row level security;
create policy "own exness claims" on public.exness_claims for select to authenticated using (auth.uid() = user_id);

create or replace function public.exness_start() returns text
language plpgsql security definer set search_path = public as $$
declare v_token text;
begin
  if auth.uid() is null then raise exception 'Please log in'; end if;
  if exists (select 1 from exness_claims where user_id = auth.uid() and status = 'approved' and expires_at > now()) then
    raise exception 'Your weekly premium is still active';
  end if;
  if exists (select 1 from exness_claims where user_id = auth.uid() and status = 'pending') then
    raise exception 'Your request is already under review';
  end if;
  select token into v_token from exness_claims
    where user_id = auth.uid() and status in ('new','await_account','await_shot') order by created_at desc limit 1;
  if v_token is null then
    insert into exness_claims(user_id) values (auth.uid()) returning token into v_token;
  end if;
  return v_token;
end $$;
revoke all on function public.exness_start() from public, anon;
grant execute on function public.exness_start() to authenticated;
