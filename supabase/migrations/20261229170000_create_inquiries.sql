create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  service text not null check (service in ('sensual', 'nuru')),
  name text not null check (char_length(name) between 1 and 100),
  phone text not null check (char_length(phone) between 10 and 30),
  email text not null check (char_length(email) between 3 and 254),
  preferred_date date not null,
  preferred_time text not null check (preferred_time in ('morning', 'afternoon', 'evening')),
  sender_hash text not null
);

create index inquiries_sender_recent on public.inquiries (sender_hash, created_at);

-- No policies on purpose: visitors can never read or write this table directly.
alter table public.inquiries enable row level security;
revoke all on public.inquiries from public, anon, authenticated, service_role;
grant select, insert on public.inquiries to service_role;

-- Returns 'saved', 'duplicate' or 'limited'.
create function public.submit_inquiry(
  p_service text, p_name text, p_phone text, p_email text,
  p_date date, p_time text, p_sender text
) returns text
language plpgsql
security invoker
set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(p_sender, 0));

  if exists (
    select 1 from public.inquiries
    where sender_hash = p_sender and lower(email) = lower(p_email)
      and service = p_service and preferred_date = p_date and preferred_time = p_time
      and created_at > now() - interval '10 minutes'
  ) then
    return 'duplicate';
  end if;

  if (
    select count(*) from public.inquiries
    where sender_hash = p_sender and created_at > now() - interval '10 minutes'
  ) >= 5 then
    return 'limited';
  end if;

  insert into public.inquiries
    (service, name, phone, email, preferred_date, preferred_time, sender_hash)
  values (p_service, p_name, p_phone, p_email, p_date, p_time, p_sender);
  return 'saved';
end;
$$;

revoke all on function public.submit_inquiry(text, text, text, text, date, text, text)
  from public, anon, authenticated;
grant execute on function public.submit_inquiry(text, text, text, text, date, text, text)
  to service_role;
