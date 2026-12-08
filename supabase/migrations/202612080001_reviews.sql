-- HURR customer reviews. Safe additive migration; does not alter existing orders.
-- Anonymous Supabase Auth must be enabled in Authentication > Providers > Anonymous.
create extension if not exists pgcrypto;

alter table public.products
  add column if not exists rating numeric(3,2) not null default 0,
  add column if not exists reviews_count integer not null default 0;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(trim(author_name)) between 2 and 60),
  city text check (city is null or char_length(city) <= 80),
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (char_length(trim(comment)) between 3 and 1200),
  verified_purchase boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reviews_one_per_user_product unique (product_id, user_id)
);

create index if not exists reviews_product_created_idx
  on public.reviews(product_id, created_at desc);

alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant insert (product_id, user_id, author_name, city, rating, comment) on public.reviews to authenticated;
grant update (author_name, city, rating, comment, updated_at) on public.reviews to authenticated;
grant delete on public.reviews to authenticated;

drop policy if exists reviews_public_read on public.reviews;
create policy reviews_public_read on public.reviews
  for select to anon, authenticated using (true);
drop policy if exists reviews_own_insert on public.reviews;
create policy reviews_own_insert on public.reviews
  for insert to authenticated with check (user_id = auth.uid() and verified_purchase = false);
drop policy if exists reviews_own_update on public.reviews;
create policy reviews_own_update on public.reviews
  for update to authenticated using (user_id = auth.uid())
  with check (user_id = auth.uid());
drop policy if exists reviews_own_delete on public.reviews;
create policy reviews_own_delete on public.reviews
  for delete to authenticated using (user_id = auth.uid());

-- Keep product summary columns synchronized. Clients cannot write these columns.
create or replace function public.refresh_product_review_summary()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare target_product uuid;
begin
  target_product := coalesce(new.product_id, old.product_id);
  update public.products p
  set reviews_count = stats.total,
      rating = coalesce(stats.average_rating, 0)
  from (
    select count(*)::integer as total, round(avg(rating), 2) as average_rating
    from public.reviews where product_id = target_product
  ) stats
  where p.id = target_product;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;
revoke all on function public.refresh_product_review_summary() from public, anon, authenticated;

drop trigger if exists reviews_refresh_product_summary on public.reviews;
create trigger reviews_refresh_product_summary
after insert or update or delete on public.reviews
for each row execute function public.refresh_product_review_summary();

-- verified_purchase is intentionally never writable by visitors. It remains false
-- until a trusted server-side order-verification workflow explicitly sets it.
