-- Run this in the Supabase SQL editor before using homepage Best Sellers
-- and sport tiles with photos.

-- ---------------------------------------------------------------------------
-- Best sellers: admin picks up to 6 products for the homepage
-- product_id uses the same type as public.products.id
-- ---------------------------------------------------------------------------

do $$
declare
  product_id_type text;
begin
  select format_type(a.atttypid, a.atttypmod)
    into product_id_type
  from pg_attribute a
  join pg_class c on c.oid = a.attrelid
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public'
    and c.relname = 'products'
    and a.attname = 'id'
    and a.attnum > 0
    and not a.attisdropped;

  if product_id_type is null then
    raise exception 'public.products.id was not found';
  end if;

  execute format($f$
    create table if not exists public.best_sellers (
      id uuid primary key default gen_random_uuid(),
      product_id %s not null unique references public.products (id) on delete cascade,
      sort_order integer not null check (sort_order between 1 and 6),
      created_at timestamptz default now()
    )
  $f$, product_id_type);
end $$;

alter table public.best_sellers enable row level security;

drop policy if exists "Public can read best sellers" on public.best_sellers;
create policy "Public can read best sellers"
  on public.best_sellers
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert best sellers" on public.best_sellers;
create policy "Admins can insert best sellers"
  on public.best_sellers
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

drop policy if exists "Admins can update best sellers" on public.best_sellers;
create policy "Admins can update best sellers"
  on public.best_sellers
  for update
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

drop policy if exists "Admins can delete best sellers" on public.best_sellers;
create policy "Admins can delete best sellers"
  on public.best_sellers
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
        and profiles.role = 'admin'
    )
  );

-- ---------------------------------------------------------------------------
-- Sport tile photos
-- ---------------------------------------------------------------------------

alter table public.sports
  add column if not exists image_url text;
