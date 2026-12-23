# Audit global du projet MEKAZONE — 15/12/2026

Périmètre : branche `claude/audit-projet-actuel-bba5d6` (identique à `fda3974`, D2.16).
Méthode : lecture intégrale de `src/` (~2 900 lignes), configs, `public/`, `supabase/` ; exécution de `npm ci`, `npm audit`, `npm outdated`, `eslint`, `tsc`, `next build` ; calcul des contrastes WCAG.

## 1. Synthèse

| Domaine | État | Commentaire |
|---|---|---|
| Build / lint / types | ✅ | `next build` OK (9 routes statiques), ESLint 0 erreur, TS strict OK |
| Architecture | ✅ | Next 16.4 App Router, Cache Components, composants serveur par défaut, très peu de JS client |
| Accessibilité | 🟠 | Bonne base (skip link, focus trap, `inert`, `<details>`), mais contrastes insuffisants |
| Contenu / conformité | 🟠 | Accroche hero « au meilleur prix » + CTA morts contredisent la ligne « aucune promesse non vérifiée » |
| SEO | 🟠 | Pas d'image OG, pas de canonical, `/contact` en « draft » mais indexable |
| Sécurité | 🟡 | Pas d'en-têtes de sécurité ; 1 vulnérabilité critique *dev-only* (cross-spawn via ESLint) |
| Qualité / outillage | 🟠 | Aucun test, pas de CI, pas de README, script `typecheck` absent |
| Back-end | ⚪ | Supabase configuré mais inutilisé (pas de client, pas de migration, `seed.sql` absent) |
| Dépôt | 🟡 | ~30 Mo de PNG de validation/sources versionnés dans `docs/` et `assets-src/` |

Le socle est propre et soigné ; les problèmes sont surtout des **incohérences de contenu**, des **contrastes**, et l'**absence d'outillage qualité** avant la phase e-commerce.

## 2. Constats détaillés (par priorité)

### P1 — À corriger rapidement

1. **Accroche commerciale non vérifiée** — `src/data/home.ts:6` « au meilleur prix » et `:10` « Voir les promotions » (aucune promotion n'existe). Contredit les corrections D2.5/D2.6bis qui ont retiré les promesses non vérifiables.
2. **Boutons hero sans action** — `src/components/home/HeroSection.tsx:71-74` : deux `<button>` sans `onClick` ni lien, actifs et focusables. Les CTA des bannières sont, eux, correctement `disabled`. Soit les désactiver, soit les transformer en ancres (`/#categories-heading`).
3. **Contrastes WCAG AA non respectés** (seuil 4,5:1 pour texte normal) :
   - eyebrow hero `text-rouge` sur `bg-noir` : **2,63:1** (`HeroSection.tsx:61`)
   - « Prix à venir » `text-gris-fonce/45` : **2,47:1** (`ProductCard.tsx:66`)
   - mention démo `text-gris-fonce/55` en 10–11 px : **3,16:1** (`ProductCard.tsx:103`)
   - prix barré `/40` : 2,20:1 ; « Rupture de stock » `rouge/70` : 4,05:1 (non rendus aujourd'hui, mais à corriger avant les vrais produits)
4. **Recherche factice** — `SiteHeader.tsx:91,114` : champ de recherche sans `<form>`, sans action ni résultat. L'utilisateur tape, valide… rien ne se passe. Le désactiver/masquer ou afficher un message « bientôt disponible ».

### P2 — Important

5. **`/contact` en « draft » mais publique et indexable** — `data/institutional/index.ts:5` marque `contact: "draft"` (donc hors sitemap et footer), mais la route existe sans `notFound()` ni `robots: { index: false }`. Statut à aligner (publier ou ajouter `noindex`).
6. **Pas d'image Open Graph** — `public/og/og-default.png` existe mais n'est référencée nulle part (`layout.tsx` `openGraph` sans `images`). Ajouter aussi `alternates.canonical` et `twitter`.
7. **Aucun en-tête de sécurité** — `next.config.ts` : ajouter `headers()` avec au minimum `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`/`frame-ancestors`, `Permissions-Policy`, puis une CSP avant d'intégrer paiement/Supabase.
8. **Aucun test ni CI** — `site-url.ts` (150 lignes de logique IPv4/IPv6 sensibles, déjà corrigée 3 fois en D2.10) n'a aucun test unitaire. Recommandé : Vitest pour `lib/`, Playwright pour les parcours (header/tiroir mobile, FAQ), workflow GitHub Actions `lint + typecheck + build`.
9. **`tsc --noEmit` échoue seul** (`Cannot find name 'LayoutProps'`) tant que `next typegen`/`next build` n'a pas tourné. Ajouter `"typecheck": "next typegen && tsc --noEmit"`.
10. **Dépendances** — `npm audit` : cross-spawn (critique, *transitif d'ESLint, dev uniquement*) et minimatch (faible). `npm audit fix` suffit. Mises à jour disponibles : next/eslint-config-next 16.5.1, react 19.3.1, tailwind 4.3.5. `@types/node` est en v20 alors que Node 20 est en fin de vie (runtime local : Node 24).

### P3 — Amélioration / dette

11. **Navigation dupliquée** — `SiteHeader.tsx:12-19` code en dur les 6 catégories alors que le footer les dérive de `homeCategories`. Risque de divergence : dériver le header de la même source.
12. **`onClose` instable** — `SiteHeader.tsx:139` passe une flèche recréée à chaque rendu ; les effets de `MobileDrawer` dépendant de `onClose` se ré-exécutent (dont le refocus du bouton Fermer). Sans effet visible aujourd'hui, mais fragile : `useCallback`.
13. **Code de défilement dupliqué** — calcul d'offset header copié dans `scrollToAnchor` et `handleNavClick` ; utiliser `scroll-margin-top` CSS (déjà `scroll-mt-36` sur les cartes) et supprimer la majeure partie du JS.
14. **Cartes catégories `role="link" aria-disabled` focusables** — 6 arrêts de tabulation sans action. Pattern documenté, mais à reconsidérer (rendre non focusables) tant que les pages catégories n'existent pas.
15. **Alt hero générique** — « Illustration hero MEKAZONE » n'apporte rien ; décrire l'image ou `alt=""` si décorative.
16. **Assets inutilisés** — `public/images/hero/*.avif|*.webp` (~1 Mo) non servis (le hero passe par `next/image` sur les `.jpg`) ; `public/og/og-produit.png` inutilisé.
17. **Supabase** — `config.toml` référence `./seed.sql` absent ; aucun client ni migration. Les variables `SUPABASE_*` de `.env.example` ne sont pas utilisées. Normal à ce stade, mais documenter la feuille de route.
18. **Poids du dépôt** — ~38 Mo d'objets git, dont 14 Mo de captures dans `docs/validation` et 16 Mo dans `assets-src`. Envisager Git LFS ou un stockage externe avant que l'historique ne grossisse.
19. **README absent** — aucune doc d'installation, scripts, conventions de commit (D2.x) ni variables d'environnement.
20. **Divers** — `layout.tsx` : `sitemap` utilise `new Date()` comme `lastModified` (change à chaque build) ; `footerCopyright` en dur « © 2026 ».

## 3. Points forts

- Rigueur éditoriale : aucune coordonnée, tarif ou délai inventé ; registre de publication des pages institutionnelles.
- Accessibilité soignée du tiroir mobile (portail, `inert`, piège de focus, Escape, restauration du scroll et du focus).
- Performance : pages 100 % statiques, polices locales `woff2`, préchargement hero par media query, AVIF/WebP pour les bannières, respect de `prefers-reduced-motion`.
- `getSiteUrl()` empêche d'émettre un `metadataBase`/sitemap pointant vers une origine locale ou privée.
- Historique git lisible et traçable (cadrage → implémentation → rapport de validation).

## 4. Plan d'action proposé

1. **Lot rapide (≈ 1 h)** : P1-1 à P1-4, `npm audit fix`, script `typecheck`.
2. **Lot SEO/sécurité** : image OG + canonical, statut `/contact`, en-têtes de sécurité.
3. **Lot qualité** : Vitest sur `site-url.ts`, Playwright header/tiroir, CI GitHub Actions, README.
4. **Avant e-commerce** : schéma Supabase + RLS, CSP, refonte nav partagée, stratégie assets (LFS).
