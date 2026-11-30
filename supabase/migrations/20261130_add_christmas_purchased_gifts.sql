-- Parent-facing Christmas gift purchases, separate from child wish lists.
create table public.christmas_purchased_gifts (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  member_id uuid references public.members(id) on delete cascade,
  recipient_type text not null check (recipient_type in ('child', 'family')),
  title text not null check (char_length(trim(title)) between 1 and 200),
  price_cents integer not null check (price_cents between 0 and 100000000),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint christmas_purchased_gifts_recipient_check check (
    (recipient_type = 'child' and member_id is not null)
    or (recipient_type = 'family' and member_id is null)
  )
);

create index christmas_purchased_gifts_household_idx on public.christmas_purchased_gifts (household_id);
create index christmas_purchased_gifts_member_idx on public.christmas_purchased_gifts (member_id);

alter table public.christmas_purchased_gifts enable row level security;

-- Spending is PIN-gated like private lists. The browser must use the RPCs below;
-- there is intentionally no direct table policy for household members.
drop policy if exists "members access Christmas purchased gifts" on public.christmas_purchased_gifts;

create or replace function public.get_christmas_purchased_gifts(p_pin text)
returns table (id uuid, member_id uuid, recipient_type text, title text, price_cents integer, created_at timestamptz)
language plpgsql
security definer
set search_path = extensions, public, private
as $$
declare
  target_household_id uuid;
begin
  if not public.verify_household_settings_pin(p_pin) then
    raise exception 'That PIN is not right.';
  end if;

  select household_id into target_household_id
  from public.members
  where user_id = auth.uid()
  limit 1;

  return query
    select gifts.id, gifts.member_id, gifts.recipient_type, gifts.title, gifts.price_cents, gifts.created_at
    from public.christmas_purchased_gifts gifts
    where gifts.household_id = target_household_id
    order by gifts.created_at;
end;
$$;

create or replace function public.add_christmas_purchased_gift(
  p_pin text,
  p_member_id uuid,
  p_recipient_type text,
  p_title text,
  p_price_cents integer
)
returns table (id uuid, created_at timestamptz)
language plpgsql
security definer
set search_path = extensions, public, private
as $$
declare
  target_household_id uuid;
  saved_id uuid;
  saved_created_at timestamptz;
begin
  if not public.verify_household_settings_pin(p_pin) then
    raise exception 'That PIN is not right.';
  end if;

  select household_id into target_household_id
  from public.members
  where user_id = auth.uid()
  limit 1;

  if p_recipient_type = 'child' then
    if not exists (
      select 1 from public.members recipient_member
      where recipient_member.id = p_member_id
        and recipient_member.household_id = target_household_id
        and recipient_member.role = 'child'
    ) then
      raise exception 'Choose a child in your household.';
    end if;
  elsif p_recipient_type <> 'family' or p_member_id is not null then
    raise exception 'Choose a valid gift recipient.';
  end if;

  insert into public.christmas_purchased_gifts as gift (household_id, member_id, recipient_type, title, price_cents, created_by)
  values (target_household_id, p_member_id, p_recipient_type, p_title, p_price_cents, auth.uid())
  returning gift.id, gift.created_at
  into saved_id, saved_created_at;

  id := saved_id;
  created_at := saved_created_at;
  return next;
end;
$$;

create or replace function public.delete_christmas_purchased_gift(p_pin text, p_gift_id uuid)
returns void
language plpgsql
security definer
set search_path = extensions, public, private
as $$
declare
  target_household_id uuid;
begin
  if not public.verify_household_settings_pin(p_pin) then
    raise exception 'That PIN is not right.';
  end if;

  select household_id into target_household_id
  from public.members
  where user_id = auth.uid()
  limit 1;

  delete from public.christmas_purchased_gifts
  where id = p_gift_id and household_id = target_household_id;
end;
$$;

revoke all on function public.get_christmas_purchased_gifts(text) from public, anon;
revoke all on function public.add_christmas_purchased_gift(text, uuid, text, text, integer) from public, anon;
revoke all on function public.delete_christmas_purchased_gift(text, uuid) from public, anon;
grant execute on function public.get_christmas_purchased_gifts(text) to authenticated;
grant execute on function public.add_christmas_purchased_gift(text, uuid, text, text, integer) to authenticated;
grant execute on function public.delete_christmas_purchased_gift(text, uuid) to authenticated;

alter publication supabase_realtime add table public.christmas_purchased_gifts;
