# KajyBudge — Application de Suivi de Budget Personnel

Application web moderne permettant de suivre ses revenus, ses dépenses, de fixer des limites budgétaires par catégorie et de visualiser l'évolution de ses finances en temps réel.

## Stack Technique

* **Frontend & Serveur :** Next.js (App Router), React, TypeScript
* **Style & Interface :** Tailwind CSS, Lucide Icons
* **Base de données & Auth :** Supabase (PostgreSQL, Row Level Security)
* **Déploiement :** Vercel

## Écrans principaux

1. **Connexion / Inscription (`/login`)** — Authentification sécurisée via Supabase Auth.
2. **Tableau de bord (`/dashboard`)** — Solde actuel, revenus/dépenses du mois, graphique de répartition et 5 dernières opérations.
3. **Transactions (`/transactions`)** — Historique filtrable (recherche, catégorie, mois) et CRUD complet.
4. **Budgets (`/budgets`)** — Plafonds mensuels par catégorie avec barres de progression.
5. **Catégories (`/categories`)** — Gestion des catégories personnalisées (*Dépenses* / *Revenus*).
6. **Statistiques (`/statistiques`)** — Comparatif Revenus vs Dépenses sur 6 mois et évolution du solde.
7. **Paramètres (`/parametres`)** — Profil, devise (ex: `MGA`), thème (`light`/`dark`) et export CSV.

## Installation & Démarrage

### 1. Cloner et installer les dépendances
```bash
git clone <url-de-ton-depot>
cd kajybudge
npm install
```

### 2. Configurer l'environnement
Créer un fichier `.env.local` à la racine :
```env
NEXT_PUBLIC_SUPABASE_URL=votre_url_projet_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_publique_anon_supabase
```

### 3. Déployer la base de données (Migrations)
```bash
npx supabase login
npx supabase link --project-ref <votre-project-id>
npx supabase db push --remote
```

### 4. Lancer le serveur de développement
```bash
npm run dev
```

## Documentation & Commandes utiles

* **Architecture & Règles de gestion :** Voir [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
* **Maquettes :** Voir [`docs/wireframe/`](./docs/wireframe/)
* **Nouvelle migration SQL :** `npx supabase migration new <nom_migration>`
* **Mettre à jour les types TS :** `npx supabase gen types typescript --remote > src/types/database.types.ts`
