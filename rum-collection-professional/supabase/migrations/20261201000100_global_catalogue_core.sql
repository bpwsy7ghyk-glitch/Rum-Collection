-- Global rum catalogue core: normalized entities and per-bottle source evidence.
-- Existing text fields are retained for backward compatibility.
begin;

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  country_code char(2),
  website_url text,
  founded_year integer check (founded_year is null or founded_year between 1500 and 2200),
  description text,
  data_confidence text not null default 'unverified'
    check (data_confidence in ('unverified','partially_verified','verified')),
  status text not null default 'draft'
    check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.independent_bottlers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  country_code char(2),
  website_url text,
  founded_year integer check (founded_year is null or founded_year between 1500 and 2200),
  description text,
  data_confidence text not null default 'unverified'
    check (data_confidence in ('unverified','partially_verified','verified')),
  status text not null default 'draft'
    check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bottle_series (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  brand_id uuid references public.brands(id) on delete set null,
  description text,
  series_type text,
  first_release_year integer check (first_release_year is null or first_release_year between 1500 and 2200),
  last_release_year integer check (last_release_year is null or last_release_year between 1500 and 2200),
  data_confidence text not null default 'unverified'
    check (data_confidence in ('unverified','partially_verified','verified')),
  status text not null default 'draft'
    check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bottle_sources (
  id uuid primary key default gen_random_uuid(),
  bottle_id uuid not null references public.bottles(id) on delete cascade,
  publisher text not null,
  source_title text,
  source_url text not null,
  source_type text not null default 'other'
    check (source_type in ('producer','distillery','bottler','label_or_packaging','auction_house','retailer','book_or_archive','independent_database','collector_submission','other')),
  reliability text not null default 'unassessed'
    check (reliability in ('unassessed','low','medium','high','primary')),
  supports_fields text[] not null default '{}',
  checked_at date,
  rights_note text,
  notes text,
  created_at timestamptz not null default now(),
  unique (bottle_id, source_url)
);

alter table public.bottles
  add column if not exists brand_id uuid references public.brands(id) on delete set null,
  add column if not exists distillery_id uuid references public.distilleries(id) on delete set null,
  add column if not exists bottler_id uuid references public.independent_bottlers(id) on delete set null,
  add column if not exists series_id uuid references public.bottle_series(id) on delete set null,
  add column if not exists rx text;

comment on column public.bottles.rx is 'RX technical field. Preserve the source notation; do not infer its meaning or value.';
comment on column public.bottles.brand_id is 'Normalized brand reference; legacy producer text is retained for compatibility.';
comment on column public.bottles.distillery_id is 'Normalized distillery reference; legacy distillery text is retained for compatibility.';
comment on column public.bottles.bottler_id is 'Normalized independent bottler reference; legacy bottler text is retained for compatibility.';
comment on table public.bottle_sources is 'Per-bottle source evidence. supports_fields identifies which bottle attributes this source supports.';

create index if not exists bottles_brand_id_idx on public.bottles(brand_id);
create index if not exists bottles_distillery_id_idx on public.bottles(distillery_id);
create index if not exists bottles_bottler_id_idx on public.bottles(bottler_id);
create index if not exists bottles_series_id_idx on public.bottles(series_id);
create index if not exists bottle_series_brand_id_idx on public.bottle_series(brand_id);
create index if not exists bottle_sources_bottle_id_idx on public.bottle_sources(bottle_id);
create index if not exists bottle_sources_type_idx on public.bottle_sources(source_type);

alter table public.brands enable row level security;
alter table public.independent_bottlers enable row level security;
alter table public.bottle_series enable row level security;
alter table public.bottle_sources enable row level security;

drop policy if exists "Published brands are public" on public.brands;
create policy "Published brands are public" on public.brands
  for select to anon, authenticated
  using (status = 'published' or public.is_admin());
drop policy if exists "Admins manage brands" on public.brands;
create policy "Admins manage brands" on public.brands
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Published independent bottlers are public" on public.independent_bottlers;
create policy "Published independent bottlers are public" on public.independent_bottlers
  for select to anon, authenticated
  using (status = 'published' or public.is_admin());
drop policy if exists "Admins manage independent bottlers" on public.independent_bottlers;
create policy "Admins manage independent bottlers" on public.independent_bottlers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Published bottle series are public" on public.bottle_series;
create policy "Published bottle series are public" on public.bottle_series
  for select to anon, authenticated
  using (status = 'published' or public.is_admin());
drop policy if exists "Admins manage bottle series" on public.bottle_series;
create policy "Admins manage bottle series" on public.bottle_series
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Sources for published bottles are public" on public.bottle_sources;
create policy "Sources for published bottles are public" on public.bottle_sources
  for select to anon, authenticated
  using (
    public.is_admin() or exists (
      select 1 from public.bottles b
      where b.id = bottle_sources.bottle_id and b.status = 'published'
    )
  );
drop policy if exists "Admins manage bottle sources" on public.bottle_sources;
create policy "Admins manage bottle sources" on public.bottle_sources
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select on public.brands, public.independent_bottlers, public.bottle_series, public.bottle_sources to anon, authenticated;
grant insert, update, delete on public.brands, public.independent_bottlers, public.bottle_series, public.bottle_sources to authenticated;

commit;
