-- Cinq catégories fixées par le project owner : Automobile, Moto, Électronique,
-- Accessoires et composants, Quincaillerie. Les produits déjà saisis suivent.
alter table public.products drop constraint products_category_check;

update public.products
set category = case category
  when 'machines' then 'quincaillerie'
  else 'electronique'
end
where category in ('machines', 'informatique', 'telephonie');

alter table public.products add constraint products_category_check
  check (category in ('automobile', 'moto', 'electronique', 'accessoires', 'quincaillerie'));
