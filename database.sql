-- Tool for scrambling (hashing) the PIN
create extension if not exists pgcrypto with schema extensions;

-- Orders table. The database checks the input and calculates the price.
create table orders (
  code text primary key default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
  name text not null check (length(trim(name)) between 2 and 50),
  phone text not null check (phone ~ '^0[0-9]{9}$'),
  shirts int not null check (shirts between 0 and 50),
  trousers int not null check (trousers between 0 and 50),
  bedsheets int not null check (bedsheets between 0 and 50),
  total int generated always as (shirts * 5 + trousers * 7 + bedsheets * 12) stored,
  status text not null default 'Received' check (status in ('Received', 'Washing', 'Ready')),
  check (shirts + trousers + bedsheets > 0)
);

-- Staff PIN, stored hashed
create table staff_pin (pin_hash text not null);
insert into staff_pin values (extensions.crypt('CHANGE-THIS-PIN', extensions.gen_salt('bf')));

-- Lock both tables: the website cannot read or change them directly
alter table orders enable row level security;
alter table staff_pin enable row level security;

-- 1. Customer places an order and gets a code
create function create_order(p_name text, p_phone text, p_shirts int, p_trousers int, p_bedsheets int)
returns text language sql security definer set search_path = '' as $$
  insert into public.orders (name, phone, shirts, trousers, bedsheets)
  values (trim(p_name), p_phone, p_shirts, p_trousers, p_bedsheets)
  returning code;
$$;

-- 2. Customer checks a status using the code
create function track_order(p_code text)
returns text language sql security definer set search_path = '' as $$
  select status from public.orders where code = upper(trim(p_code));
$$;

-- 3. Staff see all orders, only with the correct PIN
create function staff_orders(p_pin text)
returns setof public.orders language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.staff_pin where pin_hash = extensions.crypt(p_pin, pin_hash)) then
    raise exception 'Wrong PIN';
  end if;
  return query select * from public.orders;
end;
$$;

-- 4. Staff change a status, only with the correct PIN
create function set_status(p_pin text, p_code text, p_status text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.staff_pin where pin_hash = extensions.crypt(p_pin, pin_hash)) then
    raise exception 'Wrong PIN';
  end if;
  update public.orders set status = p_status where code = p_code;
end;
$$;
