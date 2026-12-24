-- Run this in the Supabase SQL editor before handing over the project.
-- It enables Row Level Security on the tables currently marked UNRESTRICTED
-- and adds policies that match the existing shop, cart, checkout, and admin flows.
--
-- After running this script, deploy the frontend change that calls place_enquiry()
-- for guest checkout. Guest checkout needs that function because guests cannot
-- read orders back after insert.

begin;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.role := 'customer';
  elsif tg_op = 'UPDATE' then
    new.role := old.role;
    new.id := old.id;
  end if;

  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
before insert or update on public.profiles
for each row
execute function public.protect_profile_role();

-- Guest checkout: insert order + items without letting guests read other orders.
create or replace function public.place_enquiry(
  p_contact_name text,
  p_contact_email text,
  p_contact_phone text,
  p_message text,
  p_promo_code text,
  p_items jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id text;
  v_item jsonb;
  v_product_id text;
  v_quantity integer;
  v_inserted integer;
begin
  if auth.uid() is not null then
    raise exception 'Signed-in users should submit enquiries from their account.';
  end if;

  if coalesce(nullif(trim(p_contact_email), ''), nullif(trim(p_contact_phone), '')) is null then
    raise exception 'A contact email or phone is required.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Cart is empty.';
  end if;

  insert into public.orders (
    contact_name,
    contact_email,
    contact_phone,
    message,
    promo_code,
    profile_id
  )
  values (
    coalesce(nullif(trim(p_contact_name), ''), 'Guest'),
    nullif(trim(p_contact_email), ''),
    nullif(trim(p_contact_phone), ''),
    p_message,
    nullif(trim(p_promo_code), ''),
    null
  )
  returning id::text into v_order_id;

  for v_item in
    select value from jsonb_array_elements(p_items)
  loop
    v_product_id := nullif(trim(v_item->>'product_id'), '');
    v_quantity := coalesce((v_item->>'quantity')::integer, 1);

    if v_product_id is null then
      raise exception 'Each cart item needs a product_id.';
    end if;

    insert into public.order_items (order_id, product_id, quantity)
    select o.id, p.id, greatest(v_quantity, 1)
    from public.orders o
    join public.products p on p.id::text = v_product_id
    where o.id::text = v_order_id;

    get diagnostics v_inserted = row_count;
    if v_inserted = 0 then
      raise exception 'Unknown product %', v_product_id;
    end if;
  end loop;

  return v_order_id;
end;
$$;

revoke all on function public.place_enquiry(text, text, text, text, text, jsonb) from public;
grant execute on function public.place_enquiry(text, text, text, text, text, jsonb) to anon;

-- ---------------------------------------------------------------------------
-- Enable RLS
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.categories enable row level security;
alter table public.sports enable row level security;
alter table public.products_categories enable row level security;
alter table public.profiles_products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

alter table public.profiles force row level security;
alter table public.products force row level security;
alter table public.categories force row level security;
alter table public.sports force row level security;
alter table public.products_categories force row level security;
alter table public.profiles_products force row level security;
alter table public.orders force row level security;
alter table public.order_items force row level security;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles
  for insert
  to authenticated
  with check (id = auth.uid());

drop policy if exists "Admins can update profiles" on public.profiles;
create policy "Admins can update profiles"
  on public.profiles
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Public catalogue: products, categories, sports, product-category links
-- ---------------------------------------------------------------------------

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
  on public.products
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products
  for delete
  to authenticated
  using (public.is_admin());

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert categories" on public.categories;
create policy "Admins can insert categories"
  on public.categories
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update categories" on public.categories;
create policy "Admins can update categories"
  on public.categories
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete categories" on public.categories;
create policy "Admins can delete categories"
  on public.categories
  for delete
  to authenticated
  using (public.is_admin());

drop policy if exists "Public can read sports" on public.sports;
create policy "Public can read sports"
  on public.sports
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert sports" on public.sports;
create policy "Admins can insert sports"
  on public.sports
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update sports" on public.sports;
create policy "Admins can update sports"
  on public.sports
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete sports" on public.sports;
create policy "Admins can delete sports"
  on public.sports
  for delete
  to authenticated
  using (public.is_admin());

drop policy if exists "Public can read product categories" on public.products_categories;
create policy "Public can read product categories"
  on public.products_categories
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert product categories" on public.products_categories;
create policy "Admins can insert product categories"
  on public.products_categories
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update product categories" on public.products_categories;
create policy "Admins can update product categories"
  on public.products_categories
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete product categories" on public.products_categories;
create policy "Admins can delete product categories"
  on public.products_categories
  for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Cart
-- ---------------------------------------------------------------------------

drop policy if exists "Users can read own cart" on public.profiles_products;
create policy "Users can read own cart"
  on public.profiles_products
  for select
  to authenticated
  using (profile_id = auth.uid());

drop policy if exists "Users can insert own cart" on public.profiles_products;
create policy "Users can insert own cart"
  on public.profiles_products
  for insert
  to authenticated
  with check (profile_id = auth.uid());

drop policy if exists "Users can update own cart" on public.profiles_products;
create policy "Users can update own cart"
  on public.profiles_products
  for update
  to authenticated
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

drop policy if exists "Users can delete own cart" on public.profiles_products;
create policy "Users can delete own cart"
  on public.profiles_products
  for delete
  to authenticated
  using (profile_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------------

drop policy if exists "Users can read own orders" on public.orders;
create policy "Users can read own orders"
  on public.orders
  for select
  to authenticated
  using (profile_id = auth.uid() or public.is_admin());

drop policy if exists "Users can insert own orders" on public.orders;
create policy "Users can insert own orders"
  on public.orders
  for insert
  to authenticated
  with check (profile_id = auth.uid());

drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Users can read own order items" on public.order_items;
create policy "Users can read own order items"
  on public.order_items
  for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.orders
      where orders.id = order_items.order_id
        and orders.profile_id = auth.uid()
    )
  );

drop policy if exists "Users can insert own order items" on public.order_items;
create policy "Users can insert own order items"
  on public.order_items
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.orders
      where orders.id = order_items.order_id
        and orders.profile_id = auth.uid()
    )
  );

commit;
