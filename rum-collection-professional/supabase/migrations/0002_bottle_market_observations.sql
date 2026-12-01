create table if not exists public.bottle_market_observations (
  id uuid primary key default gen_random_uuid(),
  bottle_id uuid not null references public.bottles(id) on delete cascade,
  observed_date date not null,
  reference_date date,
  method text not null check (method = any (array['dealer_listing','auction_realized','expert_estimate','community_purchase_range','legacy_snapshot','not_assessed']::text[])),
  amount_eur numeric(12,2),
  low_eur numeric(12,2),
  high_eur numeric(12,2),
  currency char(3) not null default 'EUR' check (currency = 'EUR'),
  source_name text not null,
  source_url text,
  source_checked_date date,
  status text not null default 'availability_unconfirmed' check (status = any (array['available','unavailable','availability_unconfirmed','historical','not_found']::text[])),
  notes text,
  created_at timestamptz not null default now(),
  constraint bottle_market_observations_amounts_check check (
    (amount_eur is null or amount_eur >= 0)
    and (low_eur is null or low_eur >= 0)
    and (high_eur is null or high_eur >= 0)
    and (low_eur is null or high_eur is null or low_eur <= high_eur)
    and (method = 'not_assessed' or amount_eur is not null or (low_eur is not null and high_eur is not null))
  )
);

comment on table public.bottle_market_observations is 'Immutable EUR-only market observations for catalogue bottles. Dealer asks, realized auction prices/ranges and legacy snapshots remain separate; no interpolated values.';
comment on column public.bottle_market_observations.observed_date is 'Date the observation was checked and recorded.';
comment on column public.bottle_market_observations.reference_date is 'Actual auction sale date when a single realized sale is recorded; null for multi-sale ranges and dealer asks.';
comment on column public.bottle_market_observations.amount_eur is 'Single observed asking price or realized auction price, in EUR only.';
comment on column public.bottle_market_observations.low_eur is 'Lower bound of a source-reported range; not a calculated midpoint.';
comment on column public.bottle_market_observations.high_eur is 'Upper bound of a source-reported range; not a calculated midpoint.';

create index if not exists bottle_market_observations_bottle_date_idx
  on public.bottle_market_observations (bottle_id, observed_date desc, reference_date desc);

create unique index if not exists bottle_market_observations_dedupe_idx
  on public.bottle_market_observations (
    bottle_id, observed_date, method,
    coalesce(source_url, ''),
    coalesce(reference_date, date '0001-01-01'),
    coalesce(amount_eur, -1),
    coalesce(low_eur, -1),
    coalesce(high_eur, -1)
  );

alter table public.bottle_market_observations enable row level security;
drop policy if exists "Market observations for published bottles are readable" on public.bottle_market_observations;
create policy "Market observations for published bottles are readable"
  on public.bottle_market_observations
  for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.bottles b
      where b.id = bottle_market_observations.bottle_id
        and b.status = 'published'
    )
  );

grant select on public.bottle_market_observations to anon, authenticated;

insert into public.bottle_market_observations
  (bottle_id, observed_date, method, low_eur, high_eur, currency, source_name, source_url, source_checked_date, status, notes)
select
  b.id,
  coalesce(nullif(b.collector_profile->'market_valuation'->>'checked_date','')::date, date '2026-11-28'),
  'legacy_snapshot',
  nullif(b.collector_profile->'market_valuation'->>'low','')::numeric,
  nullif(b.collector_profile->'market_valuation'->>'high','')::numeric,
  'EUR',
  'Legacy catalogue snapshot',
  nullif(b.collector_profile->'market_valuation'->>'url',''),
  nullif(b.collector_profile->'market_valuation'->>'checked_date','')::date,
  'historical',
  concat_ws(' | ',
    nullif(b.collector_profile->'market_valuation'->>'note',''),
    'Imported unchanged from the prior bottle profile; retained as a historical range, not a new appraisal.'
  )
from public.bottles b
where b.status = 'published'
  and b.collector_profile ? 'market_valuation'
on conflict do nothing;