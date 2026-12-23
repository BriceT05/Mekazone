-- Boutique administrable : produits, informations du site, accès admin.
-- Lecture publique limitée à ce qui est affiché ; écriture réservée aux admins (RLS).

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------- Accès admin
-- Adresses autorisées à devenir admin. Non lisible depuis l'API.
create table private.admin_emails (
  email text primary key check (email = lower(email))
);

create table private.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Un compte devient admin uniquement si son adresse est autorisée ET confirmée.
create function private.grant_admin_on_confirm() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email_confirmed_at is not null
     and exists (select 1 from private.admin_emails a where a.email = lower(new.email)) then
    insert into private.admins (user_id) values (new.id) on conflict do nothing;
  end if;
  return new;
end $$;
revoke all on function private.grant_admin_on_confirm() from public;

create trigger grant_admin_on_confirm
  after insert or update of email_confirmed_at on auth.users
  for each row execute function private.grant_admin_on_confirm();

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.admins where user_id = (select auth.uid()))
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- Appelée par l'application : « la personne connectée est-elle admin ? »
create function public.is_admin() returns boolean
language sql stable security invoker set search_path = '' as $$
  select private.is_admin()
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- ------------------------------------------------------------------- Produits
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  category text not null
    check (category in ('automobile','moto','machines','informatique','telephonie','accessoires')),
  price integer not null check (price between 1 and 1000000000),
  promo_price integer check (promo_price >= 1 and promo_price < price),
  -- Fichier du bucket product-images, ou chemin « /images/… » pour les exemples livrés avec le site.
  image_path text check (char_length(image_path) <= 300),
  in_stock boolean not null default true,
  is_visible boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_created_at_idx on public.products (created_at desc);
create trigger touch_updated_at before update on public.products
  for each row execute function private.touch_updated_at();

alter table public.products enable row level security;
revoke all on public.products from anon, authenticated;
grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;

create policy "Produits visibles : lecture publique" on public.products
  for select to anon using (is_visible);
create policy "Produits : lecture" on public.products
  for select to authenticated using (is_visible or (select private.is_admin()));
create policy "Produits : ajout admin" on public.products
  for insert to authenticated with check ((select private.is_admin()));
create policy "Produits : modification admin" on public.products
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Produits : suppression admin" on public.products
  for delete to authenticated using ((select private.is_admin()));

-- ------------------------------------------------------- Informations du site
-- Une seule ligne. Un champ vide n'est pas affiché sur le site.
create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  phone text not null default '' check (char_length(phone) <= 30),
  whatsapp text not null default '' check (char_length(whatsapp) <= 30),
  email text not null default '' check (char_length(email) <= 200),
  address text not null default '' check (char_length(address) <= 300),
  hours text not null default '' check (char_length(hours) <= 200),
  facebook text not null default '' check (char_length(facebook) <= 300),
  instagram text not null default '' check (char_length(instagram) <= 300),
  tiktok text not null default '' check (char_length(tiktok) <= 300),
  delivery_zones jsonb not null default '[]' check (jsonb_typeof(delivery_zones) = 'array'),
  delivery_note text not null default '' check (char_length(delivery_note) <= 1000),
  payment_methods text[] not null default '{}',
  payment_note text not null default '' check (char_length(payment_note) <= 1000),
  updated_at timestamptz not null default now()
);
create trigger touch_updated_at before update on public.site_settings
  for each row execute function private.touch_updated_at();
insert into public.site_settings (id) values (1);

alter table public.site_settings enable row level security;
revoke all on public.site_settings from anon, authenticated;
grant select on public.site_settings to anon;
grant select, update on public.site_settings to authenticated;

create policy "Informations : lecture publique" on public.site_settings
  for select to anon, authenticated using (true);
create policy "Informations : modification admin" on public.site_settings
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- --------------------------------------------------------------------- Photos
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 3145728, array['image/jpeg','image/png','image/webp']);

create policy "Photos produits : lecture admin" on storage.objects
  for select to authenticated using (bucket_id = 'product-images' and (select private.is_admin()));
create policy "Photos produits : ajout admin" on storage.objects
  for insert to authenticated with check (bucket_id = 'product-images' and (select private.is_admin()));
create policy "Photos produits : suppression admin" on storage.objects
  for delete to authenticated using (bucket_id = 'product-images' and (select private.is_admin()));

-- ------------------------------------------------------------------- Exemples
insert into public.products (name, category, price, image_path, is_demo, created_at)
select v.name, v.category, v.price, '/images/products/demo/' || v.file || '.webp', true,
       now() - (v.n * interval '1 minute')
from (values
  (1, 'Disque de frein ventilé', 'automobile', 45000, 'disque-frein'),
  (2, 'Roue complète, jante alliage', 'automobile', 95000, 'roue-alliage'),
  (3, 'Casque moto intégral', 'moto', 38000, 'casque-moto'),
  (4, 'Smartphone pliable', 'telephonie', 155000, 'smartphone'),
  (5, 'Clé à cliquet et douilles', 'machines', 28000, 'coffret-douilles'),
  (6, 'Jeu de clés mixtes', 'machines', 18000, 'cles-mixtes'),
  (7, 'Barrette mémoire portable', 'informatique', 22000, 'barrette-memoire'),
  (8, 'Souris sans fil ergonomique', 'accessoires', 15000, 'souris-sans-fil')
) as v (n, name, category, price, file);
