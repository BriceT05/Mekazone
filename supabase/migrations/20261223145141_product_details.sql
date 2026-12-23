-- Page produit : description et photos supplémentaires (fichiers du bucket product-images).
alter table public.products
  add column description text not null default '' check (char_length(description) <= 3000),
  add column gallery text[] not null default '{}' check (cardinality(gallery) <= 4);
