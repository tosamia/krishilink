-- KrishiLink FINAL Supabase migration (REVIEW ONLY / DO NOT EXECUTE without approval)
-- Safe-by-default: no DROP TABLE, no DELETE, no TRUNCATE.
-- Designed for a fresh Supabase project; stops with a clear error on incompatible existing schemas
-- or unexpected existing RLS policies on KrishiLink tables.

begin;

-- =========================================================
-- 0) Safety helpers (temporary, transaction-scoped)
-- =========================================================
create or replace function pg_temp.krishilink_fail(msg text)
returns void
language plpgsql
as $$
begin
  raise exception using message = msg;
end;
$$;

create or replace function pg_temp.krishilink_assert_enum(p_type text, p_labels text[])
returns void
language plpgsql
as $$
declare
  actual text[];
begin
  if not exists (
    select 1
    from pg_catalog.pg_type t
    join pg_catalog.pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public' and t.typname = p_type
  ) then
    return;
  end if;

  select array_agg(e.enumlabel order by e.enumsortorder)
    into actual
  from pg_catalog.pg_type t
  join pg_catalog.pg_namespace n on n.oid = t.typnamespace
  join pg_catalog.pg_enum e on e.enumtypid = t.oid
  where n.nspname = 'public' and t.typname = p_type;

  if actual is distinct from p_labels then
    perform pg_temp.krishilink_fail(format(
      'Incompatible enum public.%I: expected %s but found %s. Manual review required.',
      p_type, p_labels::text, actual::text
    ));
  end if;
end;
$$;

create or replace function pg_temp.krishilink_require_column(
  p_table text,
  p_column text,
  p_data_type text,
  p_udt_name text,
  p_nullable text
) returns void
language plpgsql
as $$
declare
  r record;
begin
  select c.column_name, c.data_type, c.udt_name, c.is_nullable
    into r
  from information_schema.columns c
  where c.table_schema = 'public'
    and c.table_name = p_table
    and c.column_name = p_column;

  if not found then
    perform pg_temp.krishilink_fail(format(
      'Missing required column public.%I.%I. Manual review required.', p_table, p_column
    ));
  end if;

  if p_data_type is not null and r.data_type <> p_data_type then
    perform pg_temp.krishilink_fail(format(
      'Incompatible type for public.%I.%I: expected data_type %s, found %s. Manual review required.',
      p_table, p_column, p_data_type, r.data_type
    ));
  end if;

  if p_udt_name is not null and r.udt_name <> p_udt_name then
    perform pg_temp.krishilink_fail(format(
      'Incompatible type for public.%I.%I: expected udt %s, found %s. Manual review required.',
      p_table, p_column, p_udt_name, r.udt_name
    ));
  end if;

  if p_nullable is not null and r.is_nullable <> p_nullable then
    perform pg_temp.krishilink_fail(format(
      'Incompatible nullability for public.%I.%I: expected is_nullable %s, found %s. Manual review required.',
      p_table, p_column, p_nullable, r.is_nullable
    ));
  end if;
end;
$$;

create or replace function pg_temp.krishilink_require_pk(p_table text, p_column text)
returns void
language plpgsql
as $$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint c
    join pg_catalog.pg_class t on t.oid = c.conrelid
    join pg_catalog.pg_namespace n on n.oid = t.relnamespace
    join pg_catalog.pg_attribute a on a.attrelid = t.oid and a.attnum = any(c.conkey)
    where n.nspname = 'public'
      and t.relname = p_table
      and c.contype = 'p'
      and a.attname = p_column
  ) then
    perform pg_temp.krishilink_fail(format(
      'Missing primary key on public.%I.%I. Manual review required.', p_table, p_column
    ));
  end if;
end;
$$;

create or replace function pg_temp.krishilink_require_fk(
  p_table text,
  p_column text,
  p_ref_table text,
  p_ref_column text
) returns void
language plpgsql
as $$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint c
    join pg_catalog.pg_class t on t.oid = c.conrelid
    join pg_catalog.pg_namespace n on n.oid = t.relnamespace
    join pg_catalog.pg_class rt on rt.oid = c.confrelid
    join pg_catalog.pg_namespace rn on rn.oid = rt.relnamespace
    join pg_catalog.pg_attribute a on a.attrelid = t.oid and a.attnum = any(c.conkey)
    join pg_catalog.pg_attribute ra on ra.attrelid = rt.oid and ra.attnum = any(c.confkey)
    where c.contype = 'f'
      and n.nspname = 'public'
      and t.relname = p_table
      and a.attname = p_column
      and rn.nspname = 'public'
      and rt.relname = p_ref_table
      and ra.attname = p_ref_column
  ) then
    perform pg_temp.krishilink_fail(format(
      'Missing FK public.%I.%I -> public.%I.%I. Manual review required.',
      p_table, p_column, p_ref_table, p_ref_column
    ));
  end if;
end;
$$;

create or replace function pg_temp.krishilink_require_unique(p_table text, p_column text)
returns void
language plpgsql
as $$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint c
    join pg_catalog.pg_class t on t.oid = c.conrelid
    join pg_catalog.pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = p_table
      and c.contype in ('p', 'u')
      and c.conkey = array[
        (
          select a.attnum
          from pg_catalog.pg_attribute a
          where a.attrelid = t.oid and a.attname = p_column
        )
      ]::smallint[]
  ) then
    perform pg_temp.krishilink_fail(format(
      'Missing UNIQUE/PK constraint on public.%I.%I. Manual review required.', p_table, p_column
    ));
  end if;
end;
$$;

create or replace function pg_temp.krishilink_require_check(p_table text, p_constraint text)
returns void
language plpgsql
as $$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint c
    join pg_catalog.pg_class t on t.oid = c.conrelid
    join pg_catalog.pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = p_table
      and c.conname = p_constraint
      and c.contype = 'c'
  ) then
    perform pg_temp.krishilink_fail(format(
      'Missing CHECK constraint %I on public.%I. Manual review required.',
      p_constraint, p_table
    ));
  end if;
end;
$$;

-- =========================================================
-- 1) Enum compatibility checks (must match src/types/index.ts)
-- =========================================================
select pg_temp.krishilink_assert_enum('user_role', array['farmer', 'buyer']);
select pg_temp.krishilink_assert_enum('crop_category', array['vegetables', 'fruits', 'rice', 'spices', 'pulses', 'other']);
select pg_temp.krishilink_assert_enum('crop_unit', array['kg', 'quintal', 'tonne', 'piece']);
select pg_temp.krishilink_assert_enum('listing_status', array['active', 'sold', 'removed']);
select pg_temp.krishilink_assert_enum('offer_status', array['pending', 'accepted', 'rejected', 'withdrawn']);
select pg_temp.krishilink_assert_enum('order_status', array['confirmed', 'collected', 'in_transit', 'delivered']);

do $$ begin
  create type public.user_role as enum ('farmer', 'buyer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.crop_category as enum ('vegetables', 'fruits', 'rice', 'spices', 'pulses', 'other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.crop_unit as enum ('kg', 'quintal', 'tonne', 'piece');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.listing_status as enum ('active', 'sold', 'removed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.offer_status as enum ('pending', 'accepted', 'rejected', 'withdrawn');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.order_status as enum ('confirmed', 'collected', 'in_transit', 'delivered');
exception when duplicate_object then null; end $$;

-- =========================================================
-- 2) Tables (fresh-project friendly) + safe column adds
--    NOTE: ADD COLUMN IF NOT EXISTS does NOT make an unknown existing schema compatible.
--    Strict compatibility checks below will stop on unsafe mismatches.
-- =========================================================
create table if not exists public.profiles (
  id uuid primary key,
  role public.user_role not null default 'buyer',
  name text not null default '',
  phone text not null default '',
  email text not null default '',
  location text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid not null,
  farmer_name text not null default '',
  name text not null default '',
  description text not null default '',
  photo_url text not null default '',
  category public.crop_category not null default 'other',
  quantity numeric(12,2) not null default 1,
  unit public.crop_unit not null default 'kg',
  location text not null default '',
  asking_price numeric(12,2) not null default 1,
  status public.listing_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null,
  buyer_id uuid not null,
  buyer_name text not null default '',
  offered_price numeric(12,2) not null default 1,
  quantity numeric(12,2) not null default 1,
  message text not null default '',
  status public.offer_status not null default 'pending',
  created_at timestamptz not null default now(),
  responded_at timestamptz
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null,
  offer_id uuid not null,
  buyer_id uuid not null,
  buyer_name text not null default '',
  farmer_id uuid not null,
  farmer_name text not null default '',
  crop_name text not null default '',
  photo_url text not null default '',
  quantity numeric(12,2) not null default 1,
  unit public.crop_unit not null default 'kg',
  asking_price numeric(12,2) not null default 0,
  offered_price numeric(12,2) not null default 0,
  delivery_cost numeric(12,2) not null default 0,
  platform_fee numeric(12,2) not null default 0,
  farmer_net numeric(12,2) not null default 0,
  buyer_total numeric(12,2) not null default 0,
  status public.order_status not null default 'confirmed',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null,
  status public.order_status not null default 'confirmed',
  note text not null default '',
  created_at timestamptz not null default now()
);

-- Safe column additions (no type/nullability rewrites on unknown existing data)
alter table public.profiles add column if not exists id uuid;
alter table public.profiles add column if not exists role public.user_role not null default 'buyer';
alter table public.profiles add column if not exists name text not null default '';
alter table public.profiles add column if not exists phone text not null default '';
alter table public.profiles add column if not exists email text not null default '';
alter table public.profiles add column if not exists location text not null default '';
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists created_at timestamptz not null default now();
alter table public.profiles add column if not exists updated_at timestamptz not null default now();

alter table public.listings add column if not exists id uuid default gen_random_uuid();
alter table public.listings add column if not exists farmer_id uuid;
alter table public.listings add column if not exists farmer_name text not null default '';
alter table public.listings add column if not exists name text not null default '';
alter table public.listings add column if not exists description text not null default '';
alter table public.listings add column if not exists photo_url text not null default '';
alter table public.listings add column if not exists category public.crop_category;
alter table public.listings add column if not exists quantity numeric(12,2);
alter table public.listings add column if not exists unit public.crop_unit;
alter table public.listings add column if not exists location text not null default '';
alter table public.listings add column if not exists asking_price numeric(12,2);
alter table public.listings add column if not exists status public.listing_status not null default 'active';
alter table public.listings add column if not exists created_at timestamptz not null default now();
alter table public.listings add column if not exists updated_at timestamptz not null default now();

alter table public.offers add column if not exists id uuid default gen_random_uuid();
alter table public.offers add column if not exists listing_id uuid;
alter table public.offers add column if not exists buyer_id uuid;
alter table public.offers add column if not exists buyer_name text not null default '';
alter table public.offers add column if not exists offered_price numeric(12,2);
alter table public.offers add column if not exists quantity numeric(12,2);
alter table public.offers add column if not exists message text not null default '';
alter table public.offers add column if not exists status public.offer_status not null default 'pending';
alter table public.offers add column if not exists created_at timestamptz not null default now();
alter table public.offers add column if not exists responded_at timestamptz;

alter table public.orders add column if not exists id uuid default gen_random_uuid();
alter table public.orders add column if not exists listing_id uuid;
alter table public.orders add column if not exists offer_id uuid;
alter table public.orders add column if not exists buyer_id uuid;
alter table public.orders add column if not exists buyer_name text not null default '';
alter table public.orders add column if not exists farmer_id uuid;
alter table public.orders add column if not exists farmer_name text not null default '';
alter table public.orders add column if not exists crop_name text not null default '';
alter table public.orders add column if not exists photo_url text not null default '';
alter table public.orders add column if not exists quantity numeric(12,2);
alter table public.orders add column if not exists unit public.crop_unit;
alter table public.orders add column if not exists asking_price numeric(12,2) not null default 0;
alter table public.orders add column if not exists offered_price numeric(12,2) not null default 0;
alter table public.orders add column if not exists delivery_cost numeric(12,2) not null default 0;
alter table public.orders add column if not exists platform_fee numeric(12,2) not null default 0;
alter table public.orders add column if not exists farmer_net numeric(12,2) not null default 0;
alter table public.orders add column if not exists buyer_total numeric(12,2) not null default 0;
alter table public.orders add column if not exists status public.order_status not null default 'confirmed';
alter table public.orders add column if not exists created_at timestamptz not null default now();
alter table public.orders add column if not exists updated_at timestamptz not null default now();

alter table public.order_status_history add column if not exists id uuid default gen_random_uuid();
alter table public.order_status_history add column if not exists order_id uuid;
alter table public.order_status_history add column if not exists status public.order_status;
alter table public.order_status_history add column if not exists note text not null default '';
alter table public.order_status_history add column if not exists created_at timestamptz not null default now();

-- =========================================================
-- 3) Strict schema compatibility checks (STOP on incompatibility)
-- =========================================================
select pg_temp.krishilink_require_column('profiles', 'id', 'uuid', 'uuid', 'NO');
select pg_temp.krishilink_require_column('profiles', 'role', 'USER-DEFINED', 'user_role', 'NO');
select pg_temp.krishilink_require_column('profiles', 'name', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('profiles', 'phone', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('profiles', 'email', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('profiles', 'location', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('profiles', 'avatar_url', 'text', 'text', 'YES');
select pg_temp.krishilink_require_column('profiles', 'created_at', 'timestamp with time zone', 'timestamptz', 'NO');
select pg_temp.krishilink_require_column('profiles', 'updated_at', 'timestamp with time zone', 'timestamptz', 'NO');

select pg_temp.krishilink_require_column('listings', 'id', 'uuid', 'uuid', 'NO');
select pg_temp.krishilink_require_column('listings', 'farmer_id', 'uuid', 'uuid', 'NO');
select pg_temp.krishilink_require_column('listings', 'farmer_name', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('listings', 'name', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('listings', 'description', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('listings', 'photo_url', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('listings', 'category', 'USER-DEFINED', 'crop_category', 'NO');
select pg_temp.krishilink_require_column('listings', 'quantity', 'numeric', 'numeric', 'NO');
select pg_temp.krishilink_require_column('listings', 'unit', 'USER-DEFINED', 'crop_unit', 'NO');
select pg_temp.krishilink_require_column('listings', 'location', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('listings', 'asking_price', 'numeric', 'numeric', 'NO');
select pg_temp.krishilink_require_column('listings', 'status', 'USER-DEFINED', 'listing_status', 'NO');
select pg_temp.krishilink_require_column('listings', 'created_at', 'timestamp with time zone', 'timestamptz', 'NO');
select pg_temp.krishilink_require_column('listings', 'updated_at', 'timestamp with time zone', 'timestamptz', 'NO');

select pg_temp.krishilink_require_column('offers', 'id', 'uuid', 'uuid', 'NO');
select pg_temp.krishilink_require_column('offers', 'listing_id', 'uuid', 'uuid', 'NO');
select pg_temp.krishilink_require_column('offers', 'buyer_id', 'uuid', 'uuid', 'NO');
select pg_temp.krishilink_require_column('offers', 'buyer_name', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('offers', 'offered_price', 'numeric', 'numeric', 'NO');
select pg_temp.krishilink_require_column('offers', 'quantity', 'numeric', 'numeric', 'NO');
select pg_temp.krishilink_require_column('offers', 'message', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('offers', 'status', 'USER-DEFINED', 'offer_status', 'NO');
select pg_temp.krishilink_require_column('offers', 'created_at', 'timestamp with time zone', 'timestamptz', 'NO');
select pg_temp.krishilink_require_column('offers', 'responded_at', 'timestamp with time zone', 'timestamptz', 'YES');

select pg_temp.krishilink_require_column('orders', 'id', 'uuid', 'uuid', 'NO');
select pg_temp.krishilink_require_column('orders', 'listing_id', 'uuid', 'uuid', 'NO');
select pg_temp.krishilink_require_column('orders', 'offer_id', 'uuid', 'uuid', 'NO');
select pg_temp.krishilink_require_column('orders', 'buyer_id', 'uuid', 'uuid', 'NO');
select pg_temp.krishilink_require_column('orders', 'buyer_name', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('orders', 'farmer_id', 'uuid', 'uuid', 'NO');
select pg_temp.krishilink_require_column('orders', 'farmer_name', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('orders', 'crop_name', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('orders', 'photo_url', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('orders', 'quantity', 'numeric', 'numeric', 'NO');
select pg_temp.krishilink_require_column('orders', 'unit', 'USER-DEFINED', 'crop_unit', 'NO');
select pg_temp.krishilink_require_column('orders', 'asking_price', 'numeric', 'numeric', 'NO');
select pg_temp.krishilink_require_column('orders', 'offered_price', 'numeric', 'numeric', 'NO');
select pg_temp.krishilink_require_column('orders', 'delivery_cost', 'numeric', 'numeric', 'NO');
select pg_temp.krishilink_require_column('orders', 'platform_fee', 'numeric', 'numeric', 'NO');
select pg_temp.krishilink_require_column('orders', 'farmer_net', 'numeric', 'numeric', 'NO');
select pg_temp.krishilink_require_column('orders', 'buyer_total', 'numeric', 'numeric', 'NO');
select pg_temp.krishilink_require_column('orders', 'status', 'USER-DEFINED', 'order_status', 'NO');
select pg_temp.krishilink_require_column('orders', 'created_at', 'timestamp with time zone', 'timestamptz', 'NO');
select pg_temp.krishilink_require_column('orders', 'updated_at', 'timestamp with time zone', 'timestamptz', 'NO');

select pg_temp.krishilink_require_column('order_status_history', 'id', 'uuid', 'uuid', 'NO');
select pg_temp.krishilink_require_column('order_status_history', 'order_id', 'uuid', 'uuid', 'NO');
select pg_temp.krishilink_require_column('order_status_history', 'status', 'USER-DEFINED', 'order_status', 'NO');
select pg_temp.krishilink_require_column('order_status_history', 'note', 'text', 'text', 'NO');
select pg_temp.krishilink_require_column('order_status_history', 'created_at', 'timestamp with time zone', 'timestamptz', 'NO');

-- Primary keys
select pg_temp.krishilink_require_pk('profiles', 'id');
select pg_temp.krishilink_require_pk('listings', 'id');
select pg_temp.krishilink_require_pk('offers', 'id');
select pg_temp.krishilink_require_pk('orders', 'id');
select pg_temp.krishilink_require_pk('order_status_history', 'id');

-- Foreign keys (fail if missing or mismatched; do not auto-rewrite unknown existing constraints)
select pg_temp.krishilink_require_fk('listings', 'farmer_id', 'profiles', 'id');
select pg_temp.krishilink_require_fk('offers', 'listing_id', 'listings', 'id');
select pg_temp.krishilink_require_fk('offers', 'buyer_id', 'profiles', 'id');
select pg_temp.krishilink_require_fk('orders', 'listing_id', 'listings', 'id');
select pg_temp.krishilink_require_fk('orders', 'offer_id', 'offers', 'id');
select pg_temp.krishilink_require_fk('orders', 'buyer_id', 'profiles', 'id');
select pg_temp.krishilink_require_fk('orders', 'farmer_id', 'profiles', 'id');
select pg_temp.krishilink_require_fk('order_status_history', 'order_id', 'orders', 'id');

-- Unique constraints
select pg_temp.krishilink_require_unique('orders', 'offer_id');

-- =========================================================
-- 4) Constraints/indexes (table-specific, safe to add when missing)
-- =========================================================
do $$ begin
  if not exists (
    select 1 from pg_catalog.pg_constraint c
    join pg_catalog.pg_class t on t.oid = c.conrelid
    join pg_catalog.pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public' and t.relname = 'profiles' and c.conname = 'profiles_name_not_blank'
  ) then
    alter table public.profiles
      add constraint profiles_name_not_blank check (char_length(trim(name)) > 0);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_catalog.pg_constraint c join pg_catalog.pg_class t on t.oid=c.conrelid join pg_catalog.pg_namespace n on n.oid=t.relnamespace
    where n.nspname='public' and t.relname='listings' and c.conname='listings_name_not_blank'
  ) then
    alter table public.listings add constraint listings_name_not_blank check (char_length(trim(name)) > 0);
  end if;
  if not exists (
    select 1 from pg_catalog.pg_constraint c join pg_catalog.pg_class t on t.oid=c.conrelid join pg_catalog.pg_namespace n on n.oid=t.relnamespace
    where n.nspname='public' and t.relname='listings' and c.conname='listings_location_not_blank'
  ) then
    alter table public.listings add constraint listings_location_not_blank check (char_length(trim(location)) > 0);
  end if;
  if not exists (
    select 1 from pg_catalog.pg_constraint c join pg_catalog.pg_class t on t.oid=c.conrelid join pg_catalog.pg_namespace n on n.oid=t.relnamespace
    where n.nspname='public' and t.relname='listings' and c.conname='listings_quantity_positive'
  ) then
    alter table public.listings add constraint listings_quantity_positive check (quantity > 0);
  end if;
  if not exists (
    select 1 from pg_catalog.pg_constraint c join pg_catalog.pg_class t on t.oid=c.conrelid join pg_catalog.pg_namespace n on n.oid=t.relnamespace
    where n.nspname='public' and t.relname='listings' and c.conname='listings_asking_price_positive'
  ) then
    alter table public.listings add constraint listings_asking_price_positive check (asking_price > 0);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_catalog.pg_constraint c join pg_catalog.pg_class t on t.oid=c.conrelid join pg_catalog.pg_namespace n on n.oid=t.relnamespace
    where n.nspname='public' and t.relname='offers' and c.conname='offers_price_positive'
  ) then
    alter table public.offers add constraint offers_price_positive check (offered_price > 0);
  end if;
  if not exists (
    select 1 from pg_catalog.pg_constraint c join pg_catalog.pg_class t on t.oid=c.conrelid join pg_catalog.pg_namespace n on n.oid=t.relnamespace
    where n.nspname='public' and t.relname='offers' and c.conname='offers_quantity_positive'
  ) then
    alter table public.offers add constraint offers_quantity_positive check (quantity > 0);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_catalog.pg_constraint c join pg_catalog.pg_class t on t.oid=c.conrelid join pg_catalog.pg_namespace n on n.oid=t.relnamespace
    where n.nspname='public' and t.relname='orders' and c.conname='orders_quantity_positive'
  ) then
    alter table public.orders add constraint orders_quantity_positive check (quantity > 0);
  end if;
  if not exists (
    select 1 from pg_catalog.pg_constraint c join pg_catalog.pg_class t on t.oid=c.conrelid join pg_catalog.pg_namespace n on n.oid=t.relnamespace
    where n.nspname='public' and t.relname='orders' and c.conname='orders_money_non_negative'
  ) then
    alter table public.orders add constraint orders_money_non_negative check (
      asking_price >= 0 and offered_price >= 0 and delivery_cost >= 0 and platform_fee >= 0
    );
  end if;
  if not exists (
    select 1 from pg_catalog.pg_constraint c join pg_catalog.pg_class t on t.oid=c.conrelid join pg_catalog.pg_namespace n on n.oid=t.relnamespace
    where n.nspname='public' and t.relname='orders' and c.conname='orders_money_consistency_check'
  ) then
    alter table public.orders add constraint orders_money_consistency_check check (
      buyer_total = (round(offered_price * quantity) + delivery_cost + platform_fee)
      and farmer_net = (round(offered_price * quantity) - platform_fee)
    );
  end if;
end $$;

-- Required check constraints must exist (table-specific)
select pg_temp.krishilink_require_check('profiles', 'profiles_name_not_blank');
select pg_temp.krishilink_require_check('listings', 'listings_name_not_blank');
select pg_temp.krishilink_require_check('listings', 'listings_location_not_blank');
select pg_temp.krishilink_require_check('listings', 'listings_quantity_positive');
select pg_temp.krishilink_require_check('listings', 'listings_asking_price_positive');
select pg_temp.krishilink_require_check('offers', 'offers_price_positive');
select pg_temp.krishilink_require_check('offers', 'offers_quantity_positive');
select pg_temp.krishilink_require_check('orders', 'orders_quantity_positive');
select pg_temp.krishilink_require_check('orders', 'orders_money_non_negative');
select pg_temp.krishilink_require_check('orders', 'orders_money_consistency_check');

-- Indexes
create index if not exists listings_farmer_id_idx on public.listings (farmer_id);
create index if not exists listings_status_created_idx on public.listings (status, created_at desc);
create index if not exists listings_category_idx on public.listings (category);
create index if not exists listings_location_idx on public.listings (location);
create index if not exists offers_listing_id_idx on public.offers (listing_id);
create index if not exists offers_buyer_id_idx on public.offers (buyer_id);
create index if not exists offers_status_idx on public.offers (status);
create index if not exists orders_buyer_id_idx on public.orders (buyer_id);
create index if not exists orders_farmer_id_idx on public.orders (farmer_id);
create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists order_status_history_order_id_created_idx on public.order_status_history (order_id, created_at asc);

-- =========================================================
-- 5) Security/validation functions & triggers
-- =========================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

create or replace function public.protect_profile_identity()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_jwt_role text;
begin
  if new.id <> old.id then
    raise exception 'Profile id cannot be changed';
  end if;

  if new.role is distinct from old.role then
    -- Trusted server-side role provisioning only (service_role). No normal user promotion.
    v_jwt_role := current_setting('request.jwt.claim.role', true);
    if v_jwt_role is distinct from 'service_role' then
      raise exception 'Profile role cannot be changed by users. Use trusted service_role provisioning.';
    end if;
  end if;

  return new;
end;
$$;

create or replace function public.enforce_listing_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_role public.user_role;
  v_name text;
  v_jwt_role text;
begin
  v_uid := auth.uid();
  v_jwt_role := current_setting('request.jwt.claim.role', true);

  -- Allow trusted service-side operations (if ever needed) without end-user auth context.
  if v_jwt_role = 'service_role' then
    if tg_op = 'INSERT' then
      new.created_at := coalesce(new.created_at, pg_catalog.now());
      new.updated_at := pg_catalog.now();
      return new;
    else
      new.updated_at := pg_catalog.now();
      return new;
    end if;
  end if;

  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select p.role, p.name
    into v_role, v_name
  from public.profiles p
  where p.id = v_uid;

  if v_role is distinct from 'farmer'::public.user_role then
    raise exception 'Only farmers can create or modify listings';
  end if;

  if tg_op = 'INSERT' then
    new.id := coalesce(new.id, gen_random_uuid());
    new.farmer_id := v_uid;
    new.farmer_name := coalesce(v_name, '');
    new.created_at := pg_catalog.now();
    new.updated_at := pg_catalog.now();
    if new.status not in ('active'::public.listing_status, 'removed'::public.listing_status) then
      raise exception 'New listings may only be active or removed';
    end if;

  elsif tg_op = 'UPDATE' then
    if old.farmer_id <> v_uid then
      raise exception 'Only the listing owner can modify this listing';
    end if;
    if new.id <> old.id then raise exception 'Listing id cannot be changed'; end if;
    if new.farmer_id <> old.farmer_id then raise exception 'Listing owner cannot be changed'; end if;
    if new.created_at <> old.created_at then raise exception 'Listing created_at cannot be changed'; end if;
    if old.status = 'sold'::public.listing_status then
      raise exception 'Sold listings cannot be edited directly';
    end if;

    -- Farmers may edit crop details and move active <-> removed only.
    -- Only accept_offer() may mark a listing sold.
    -- Defense-in-depth: require RPC-set transaction GUC AND existence of a matching
    -- confirmed order + accepted offer created by trusted RPC (users cannot insert those rows).
    if new.status is distinct from old.status then
      if (
        old.status = 'active'::public.listing_status
        and new.status = 'removed'::public.listing_status
      ) or (
        old.status = 'removed'::public.listing_status
        and new.status = 'active'::public.listing_status
      ) then
        -- allowed farmer soft-delete/restore
        null;
      elsif (
        old.status = 'active'::public.listing_status
        and new.status = 'sold'::public.listing_status
        and current_setting('app.krishilink_allow_listing_sold', true) = 'on'
        and exists (
          select 1
          from public.orders o
          join public.offers ofr on ofr.id = o.offer_id
          where o.listing_id = old.id
            and o.farmer_id = v_uid
            and o.status = 'confirmed'::public.order_status
            and ofr.listing_id = old.id
            and ofr.status = 'accepted'::public.offer_status
        )
      ) then
        -- allowed only for accept_offer() RPC transaction
        null;
      else
        raise exception 'Invalid listing status transition for direct update';
      end if;
    end if;

    new.farmer_id := old.farmer_id;
    new.created_at := old.created_at;
    new.updated_at := pg_catalog.now();
    new.farmer_name := coalesce(v_name, old.farmer_name, '');
  end if;

  return new;
end;
$$;

create or replace function public.enforce_offer_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_role public.user_role;
  v_name text;
  v_listing public.listings%rowtype;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select p.role, p.name
    into v_role, v_name
  from public.profiles p
  where p.id = v_uid;

  if v_role is distinct from 'buyer'::public.user_role then
    raise exception 'Only buyers can create offers';
  end if;

  -- Lock listing row so a concurrent accept/sale cannot race with offer creation.
  select *
    into v_listing
  from public.listings l
  where l.id = new.listing_id
  for update;

  if not found then
    raise exception 'Listing not found';
  end if;
  if v_listing.status <> 'active'::public.listing_status then
    raise exception 'Offers can only be created for active listings';
  end if;
  if v_listing.farmer_id = v_uid then
    raise exception 'Cannot create an offer on your own listing';
  end if;
  if new.quantity is null or new.quantity <= 0 then
    raise exception 'Offer quantity must be greater than zero';
  end if;
  if new.quantity > v_listing.quantity then
    raise exception 'Offer quantity cannot exceed available listing quantity';
  end if;
  if new.offered_price is null or new.offered_price <= 0 then
    raise exception 'Offer price must be greater than zero';
  end if;

  new.id := coalesce(new.id, gen_random_uuid());
  new.buyer_id := v_uid;
  new.buyer_name := coalesce(v_name, '');
  new.status := 'pending'::public.offer_status;
  new.responded_at := null;
  new.created_at := pg_catalog.now();
  return new;
end;
$$;

-- Triggers (rerunnable)
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists profiles_protect_identity on public.profiles;
create trigger profiles_protect_identity
before update on public.profiles
for each row execute function public.protect_profile_identity();

drop trigger if exists listings_set_updated_at on public.listings;
create trigger listings_set_updated_at
before update on public.listings
for each row execute function public.set_updated_at();

drop trigger if exists listings_enforce_write on public.listings;
create trigger listings_enforce_write
before insert or update on public.listings
for each row execute function public.enforce_listing_write();

drop trigger if exists offers_enforce_insert on public.offers;
create trigger offers_enforce_insert
before insert on public.offers
for each row execute function public.enforce_offer_insert();

-- =========================================================
-- 6) RLS policies (inspect first; stop on unexpected policies)
-- =========================================================
do $$
declare
  r record;
begin
  for r in
    select p.policyname, p.tablename
    from pg_catalog.pg_policies p
    where p.schemaname = 'public'
      and p.tablename in ('profiles', 'listings', 'offers', 'orders', 'order_status_history')
      and p.policyname not in (
        'profiles_select_own',
        'profiles_insert_own_buyer',
        'profiles_update_own',
        'listings_select_public_active',
        'listings_select_own_farmer',
        'listings_insert_own_farmer',
        'listings_update_own_farmer',
        'offers_select_buyer_or_listing_farmer',
        'offers_insert_own_buyer',
        'orders_select_participants',
        'order_history_select_participants'
      )
  loop
    perform pg_temp.krishilink_fail(format(
      'Unexpected RLS policy found on public.%I: %I. Manual review required; refusing to continue.',
      r.tablename, r.policyname
    ));
  end loop;
end $$;

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.offers enable row level security;
alter table public.orders enable row level security;
alter table public.order_status_history enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
on public.profiles
for select
to authenticated
using (auth.uid() = id);

drop policy if exists profiles_insert_own_buyer on public.profiles;
create policy profiles_insert_own_buyer
on public.profiles
for insert
to authenticated
with check (
  auth.uid() = id
  and role = 'buyer'::public.user_role
);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists listings_select_public_active on public.listings;
create policy listings_select_public_active
on public.listings
for select
to anon, authenticated
using (status = 'active'::public.listing_status);

drop policy if exists listings_select_own_farmer on public.listings;
create policy listings_select_own_farmer
on public.listings
for select
to authenticated
using (farmer_id = auth.uid());

drop policy if exists listings_insert_own_farmer on public.listings;
create policy listings_insert_own_farmer
on public.listings
for insert
to authenticated
with check (farmer_id = auth.uid());

drop policy if exists listings_update_own_farmer on public.listings;
create policy listings_update_own_farmer
on public.listings
for update
to authenticated
using (farmer_id = auth.uid())
with check (farmer_id = auth.uid());

drop policy if exists offers_select_buyer_or_listing_farmer on public.offers;
create policy offers_select_buyer_or_listing_farmer
on public.offers
for select
to authenticated
using (
  buyer_id = auth.uid()
  or exists (
    select 1
    from public.listings l
    where l.id = offers.listing_id
      and l.farmer_id = auth.uid()
  )
);

drop policy if exists offers_insert_own_buyer on public.offers;
create policy offers_insert_own_buyer
on public.offers
for insert
to authenticated
with check (
  buyer_id = auth.uid()
  and status = 'pending'::public.offer_status
);

drop policy if exists orders_select_participants on public.orders;
create policy orders_select_participants
on public.orders
for select
to authenticated
using (buyer_id = auth.uid() or farmer_id = auth.uid());

drop policy if exists order_history_select_participants on public.order_status_history;
create policy order_history_select_participants
on public.order_status_history
for select
to authenticated
using (
  exists (
    select 1
    from public.orders o
    where o.id = order_status_history.order_id
      and (o.buyer_id = auth.uid() or o.farmer_id = auth.uid())
  )
);

-- =========================================================
-- 7) Explicit privilege baseline (REVOKE first, then minimal GRANTs)
-- =========================================================
revoke all privileges on table public.profiles from public, anon, authenticated;
revoke all privileges on table public.listings from public, anon, authenticated;
revoke all privileges on table public.offers from public, anon, authenticated;
revoke all privileges on table public.orders from public, anon, authenticated;
revoke all privileges on table public.order_status_history from public, anon, authenticated;

revoke all privileges on all sequences in schema public from public, anon, authenticated;

-- Profiles: users can read/insert own row (buyer-only on insert) and update safe fields only.
grant select (id, role, name, phone, email, location, avatar_url, created_at, updated_at) on table public.profiles to authenticated;
grant insert (id, role, name, phone, email, location, avatar_url) on table public.profiles to authenticated;
grant update (name, phone, email, location, avatar_url) on table public.profiles to authenticated; -- role/id not grantable

-- Listings: public can read active rows (RLS limits rows); farmers can insert/update own listings.
grant select on table public.listings to anon, authenticated;
grant insert (farmer_id, farmer_name, name, description, photo_url, category, quantity, unit, location, asking_price, status) on table public.listings to authenticated;
grant update (name, description, photo_url, category, quantity, unit, location, asking_price, status) on table public.listings to authenticated; -- ownership/timestamps/system fields protected

-- Offers: participants can read (RLS), buyers can insert (RLS+trigger). No direct update/delete.
grant select on table public.offers to authenticated;
grant insert (listing_id, buyer_id, buyer_name, offered_price, quantity, message, status) on table public.offers to authenticated;

-- Orders/history: read-only to authenticated participants. No direct client writes.
grant select on table public.orders to authenticated;
grant select on table public.order_status_history to authenticated;

-- =========================================================
-- 8) RPC functions (SECURITY DEFINER, safe search_path, qualified names)
-- =========================================================
create or replace function public.set_profile_role(target_user_id uuid, new_role public.user_role)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_jwt_role text;
  v_row public.profiles%rowtype;
begin
  -- Trusted server-side process only. service_role key must NEVER be exposed in browser code.
  v_jwt_role := current_setting('request.jwt.claim.role', true);
  if v_jwt_role is distinct from 'service_role' then
    raise exception 'Forbidden: only trusted service_role may change profile roles';
  end if;

  if target_user_id is null then
    raise exception 'target_user_id is required';
  end if;
  if new_role not in ('farmer'::public.user_role, 'buyer'::public.user_role) then
    raise exception 'Invalid role';
  end if;

  update public.profiles p
  set role = new_role,
      updated_at = pg_catalog.now()
  where p.id = target_user_id
  returning p.* into v_row;

  if not found then
    raise exception 'Profile not found';
  end if;

  return v_row;
end;
$$;

create or replace function public.withdraw_offer(p_offer_id uuid)
returns public.offers
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_offer public.offers%rowtype;
  v_row public.offers%rowtype;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select *
    into v_offer
  from public.offers o
  where o.id = p_offer_id
  for update;

  if not found then
    raise exception 'Offer not found';
  end if;
  if v_offer.buyer_id <> v_uid then
    raise exception 'Only the buyer who created this offer can withdraw it';
  end if;
  if v_offer.status <> 'pending'::public.offer_status then
    raise exception 'Only pending offers can be withdrawn';
  end if;

  update public.offers o
  set status = 'withdrawn'::public.offer_status,
      responded_at = pg_catalog.now()
  where o.id = p_offer_id
    and o.status = 'pending'::public.offer_status
    and o.buyer_id = v_uid
  returning o.* into v_row;

  if not found then
    raise exception 'Offer could not be withdrawn';
  end if;

  return v_row;
end;
$$;

create or replace function public.reject_offer(p_offer_id uuid)
returns public.offers
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_offer public.offers%rowtype;
  v_listing public.listings%rowtype;
  v_row public.offers%rowtype;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select *
    into v_offer
  from public.offers o
  where o.id = p_offer_id
  for update;

  if not found then
    raise exception 'Offer not found';
  end if;
  if v_offer.status <> 'pending'::public.offer_status then
    raise exception 'Only pending offers can be rejected';
  end if;

  select *
    into v_listing
  from public.listings l
  where l.id = v_offer.listing_id
  for update;

  if not found then
    raise exception 'Listing not found';
  end if;
  if v_listing.farmer_id <> v_uid then
    raise exception 'Only the listing owner can reject this offer';
  end if;

  update public.offers o
  set status = 'rejected'::public.offer_status,
      responded_at = pg_catalog.now()
  where o.id = p_offer_id
    and o.status = 'pending'::public.offer_status
  returning o.* into v_row;

  if not found then
    raise exception 'Offer could not be rejected';
  end if;

  return v_row;
end;
$$;

create or replace function public.accept_offer(p_offer_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_offer public.offers%rowtype;
  v_listing public.listings%rowtype;
  v_buyer_name text;
  v_farmer_name text;
  v_order public.orders%rowtype;
  v_gross numeric(12,2);
  v_delivery numeric(12,2);
  v_fee numeric(12,2);
  v_buyer_total numeric(12,2);
  v_farmer_net numeric(12,2);
  v_rows integer;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  -- Lock offer row first.
  select *
    into v_offer
  from public.offers o
  where o.id = p_offer_id
  for update;

  if not found then
    raise exception 'Offer not found';
  end if;
  if v_offer.status <> 'pending'::public.offer_status then
    raise exception 'Only pending offers can be accepted';
  end if;

  -- Lock listing row to prevent concurrent acceptance/sale/create races.
  select *
    into v_listing
  from public.listings l
  where l.id = v_offer.listing_id
  for update;

  if not found then
    raise exception 'Listing not found';
  end if;
  if v_listing.farmer_id <> v_uid then
    raise exception 'Only the listing owner can accept this offer';
  end if;
  if v_listing.status <> 'active'::public.listing_status then
    raise exception 'Only active listings can be accepted';
  end if;
  if v_offer.quantity > v_listing.quantity then
    raise exception 'Offer quantity exceeds available listing quantity';
  end if;

  select p.name into v_buyer_name from public.profiles p where p.id = v_offer.buyer_id;
  select p.name into v_farmer_name from public.profiles p where p.id = v_listing.farmer_id;

  -- EXACT pricing formula from src/lib/api/pricing.ts + src/data/constants.ts
  -- grossSubtotal = Math.round(offeredPrice * quantity)
  -- deliveryCost = DELIVERY_FLAT_FEE + Math.round(quantity / 50) * 20
  -- platformFee = Math.round(grossSubtotal * PLATFORM_FEE_RATE) where PLATFORM_FEE_RATE = 0.01
  -- buyerTotal = grossSubtotal + deliveryCost + platformFee
  -- farmerNet = grossSubtotal - platformFee
  v_gross := round((v_offer.offered_price * v_offer.quantity)::numeric, 0);
  v_delivery := (120 + (round((v_offer.quantity / 50.0)::numeric, 0) * 20))::numeric(12,2);
  v_fee := round((v_gross * 0.01)::numeric, 0);
  v_buyer_total := v_gross + v_delivery + v_fee;
  v_farmer_net := v_gross - v_fee;

  -- 1) Exactly one order per accepted offer (orders.offer_id is UNIQUE)
  insert into public.orders (
    listing_id,
    offer_id,
    buyer_id,
    buyer_name,
    farmer_id,
    farmer_name,
    crop_name,
    photo_url,
    quantity,
    unit,
    asking_price,
    offered_price,
    delivery_cost,
    platform_fee,
    farmer_net,
    buyer_total,
    status,
    created_at,
    updated_at
  ) values (
    v_listing.id,
    v_offer.id,
    v_offer.buyer_id,
    coalesce(v_buyer_name, v_offer.buyer_name, ''),
    v_listing.farmer_id,
    coalesce(v_farmer_name, v_listing.farmer_name, ''),
    v_listing.name,
    v_listing.photo_url,
    v_offer.quantity,
    v_listing.unit,
    v_listing.asking_price,
    v_offer.offered_price,
    v_delivery,
    v_fee,
    v_farmer_net,
    v_buyer_total,
    'confirmed'::public.order_status,
    pg_catalog.now(),
    pg_catalog.now()
  )
  returning * into v_order;

  -- 2) Exactly one offer acceptance (pending -> accepted)
  update public.offers o
  set status = 'accepted'::public.offer_status,
      responded_at = pg_catalog.now()
  where o.id = v_offer.id
    and o.status = 'pending'::public.offer_status;
  get diagnostics v_rows = row_count;
  if v_rows <> 1 then
    raise exception 'Offer state changed before acceptance completed';
  end if;

  -- 3) Exactly one listing sale (active -> sold)
  perform set_config('app.krishilink_allow_listing_sold', 'on', true);
  update public.listings l
  set status = 'sold'::public.listing_status,
      updated_at = pg_catalog.now()
  where l.id = v_listing.id
    and l.status = 'active'::public.listing_status;
  get diagnostics v_rows = row_count;
  if v_rows <> 1 then
    raise exception 'Listing state changed before acceptance completed';
  end if;

  -- 4) Exactly one initial history entry
  insert into public.order_status_history (
    order_id,
    status,
    note,
    created_at
  ) values (
    v_order.id,
    'confirmed'::public.order_status,
    'Offer accepted, order confirmed',
    pg_catalog.now()
  );

  return v_order;
end;
$$;

create or replace function public.advance_order_status(p_order_id uuid)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_order public.orders%rowtype;
  v_next public.order_status;
  v_note text;
  v_row public.orders%rowtype;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select *
    into v_order
  from public.orders o
  where o.id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found';
  end if;

  -- Demo behavior (enforced): either buyer or farmer participant may advance one step.
  if v_uid <> v_order.buyer_id and v_uid <> v_order.farmer_id then
    raise exception 'Only order participants can update order status';
  end if;

  if v_order.status = 'confirmed'::public.order_status then
    v_next := 'collected'::public.order_status;
    v_note := 'Crop collected by the delivery partner';
  elsif v_order.status = 'collected'::public.order_status then
    v_next := 'in_transit'::public.order_status;
    v_note := 'Shipment is on the way';
  elsif v_order.status = 'in_transit'::public.order_status then
    v_next := 'delivered'::public.order_status;
    v_note := 'Delivered to the buyer';
  elsif v_order.status = 'delivered'::public.order_status then
    raise exception 'Order is already delivered';
  else
    raise exception 'Invalid order status transition';
  end if;

  update public.orders o
  set status = v_next,
      updated_at = pg_catalog.now()
  where o.id = p_order_id
    and o.status = v_order.status
  returning o.* into v_row;

  if not found then
    raise exception 'Order status could not be advanced';
  end if;

  insert into public.order_status_history (order_id, status, note, created_at)
  values (p_order_id, v_next, v_note, pg_catalog.now());

  return v_row;
end;
$$;

-- Explicit function ownership (best-effort hardening for Supabase)
alter function public.set_updated_at() owner to postgres;
alter function public.protect_profile_identity() owner to postgres;
alter function public.enforce_listing_write() owner to postgres;
alter function public.enforce_offer_insert() owner to postgres;
alter function public.set_profile_role(uuid, public.user_role) owner to postgres;
alter function public.withdraw_offer(uuid) owner to postgres;
alter function public.reject_offer(uuid) owner to postgres;
alter function public.accept_offer(uuid) owner to postgres;
alter function public.advance_order_status(uuid) owner to postgres;

-- Explicit EXECUTE privileges (no unintended public execution)
revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.protect_profile_identity() from public, anon, authenticated;
revoke all on function public.enforce_listing_write() from public, anon, authenticated;
revoke all on function public.enforce_offer_insert() from public, anon, authenticated;
revoke all on function public.set_profile_role(uuid, public.user_role) from public, anon, authenticated;
revoke all on function public.withdraw_offer(uuid) from public, anon, authenticated;
revoke all on function public.reject_offer(uuid) from public, anon, authenticated;
revoke all on function public.accept_offer(uuid) from public, anon, authenticated;
revoke all on function public.advance_order_status(uuid) from public, anon, authenticated;

grant execute on function public.set_profile_role(uuid, public.user_role) to service_role;
grant execute on function public.withdraw_offer(uuid) to authenticated;
grant execute on function public.reject_offer(uuid) to authenticated;
grant execute on function public.accept_offer(uuid) to authenticated;
grant execute on function public.advance_order_status(uuid) to authenticated;

commit;
