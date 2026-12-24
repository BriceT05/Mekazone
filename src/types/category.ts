export type Category = {
  slug: string;
  label: string;
  icon: string;
  /** Photo affichée dans le menu « Toutes les catégories ». */
  image: string;
  /** Exemples montrés au gérant quand il classe un produit. */
  hint?: string;
};
