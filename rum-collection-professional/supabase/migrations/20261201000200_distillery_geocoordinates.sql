begin;

alter table public.distilleries
  add column if not exists latitude numeric(9,6),
  add column if not exists longitude numeric(9,6),
  add column if not exists coordinate_precision text,
  add column if not exists coordinates_source_url text,
  add column if not exists coordinates_checked_at timestamptz;

alter table public.distilleries
  drop constraint if exists distilleries_latitude_range_check,
  drop constraint if exists distilleries_longitude_range_check,
  drop constraint if exists distilleries_coordinate_precision_check;

alter table public.distilleries
  add constraint distilleries_latitude_range_check
    check (latitude is null or latitude between -90 and 90),
  add constraint distilleries_longitude_range_check
    check (longitude is null or longitude between -180 and 180),
  add constraint distilleries_coordinate_precision_check
    check (coordinate_precision is null or coordinate_precision in ('facility','street','locality','region','approximate'));

create index if not exists distilleries_coordinates_idx
  on public.distilleries (latitude, longitude)
  where latitude is not null and longitude is not null;

comment on column public.distilleries.latitude is 'WGS84 latitude; null when an adequately sourced location is unavailable.';
comment on column public.distilleries.longitude is 'WGS84 longitude; null when an adequately sourced location is unavailable.';
comment on column public.distilleries.coordinate_precision is 'Geographic precision of the published point; facility means the distillery site, not an inferred town centre.';
comment on column public.distilleries.coordinates_source_url is 'Source supporting the published coordinates.';
comment on column public.distilleries.coordinates_checked_at is 'Timestamp when the coordinate source was checked.';

commit;
