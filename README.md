# KajyBudget — Application de Suivi de Budget Personnel

Application web fullstack moderne permettant de suivre ses revenus et ses dépenses, de fixer des limites budgétaires mensuelles par catégorie et de visualiser l'évolution de ses finances en temps réel.

**Application en ligne :** [https://kajybudget.vercel.app](https://kajybudget.vercel.app)

![alt text](<Screenshot From 2026-12-23 11-02-20.png>)

## Stack Technique

* **Frontend & Serveur :** Next.js 16 (App Router, Server Components, Proxy), React 19, TypeScript
* **Style & Interface :** Tailwind CSS v4 (Mode Clair & Sombre), Lucide Icons
* **Base de données & Auth :** Supabase (PostgreSQL, Auth PKCE, Row Level Security, Triggers & RPC)
* **Outils & Déploiement :** Supabase CLI (Migrations versionnées), Vercel

## Fonctionnalités & Écrans

1. **Connexion / Inscription (`/login`)** — Authentification sécurisée via Supabase Auth (inscription avec création automatique du profil et des catégories initiales, confirmation email, récupération de mot de passe).
2. **Tableau de bord (`/dashboard`)** — Vue d'ensemble en temps réel : solde actuel calculé dynamiquement, revenus/dépenses du mois, bascule rapide du thème et 5 dernières opérations.
3. **Transactions (`/transactions`)** — Historique complet paginé avec recherche en direct, filtres combinés (catégorie, mois) et modale d'ajout/modification/suppression.
4. **Budgets (`/budgets`)** — Définition de plafonds mensuels par catégorie de dépense avec sélecteur Mois/Année illimité, barres de progression (vert, orange, rouge) et alertes de dépassement.
5. **Catégories (`/categories`)** — Double panneau *Dépenses* / *Revenus* avec sélecteur d'icônes et couleurs, recherche et compteur de transactions associées.
6. **Statistiques (`/statistiques`)** — Graphiques comparatifs natifs (Revenus vs Dépenses en barres, évolution du Solde Net en courbe SVG) sur 3, 6 ou 12 mois, Top Catégories et export CSV.
7. **Paramètres (`/parametres`)** — Gestion du profil, choix de la devise (`MGA`, `EUR`, `USD`, `GBP`), thème (`light`/`dark`), changement de mot de passe, export CSV complet et suppression définitive du compte.

## Installation & Démarrage

### 1. Cloner le dépôt et installer les dépendances
```bash
git clone https://github.com/HappyMmj/kajybudget.git
cd kajy_budget
npm install
```

### 2. Configurer les variables d'environnement
Créer un fichier `.env.local` à la racine du projet :
```env
NEXT_PUBLIC_SUPABASE_URL=votre_url_projet_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_publique_anon_supabase
```

### 3. Déployer la base de données (Migrations Supabase)
```bash
npx supabase login
npx supabase link --project-ref <votre-project-id>
npx supabase db push --remote
```

### 4. Lancer l'application en local
```bash
npm run dev
```
Ouvrir [http://localhost:3000](http://localhost:3000) dans le navigateur.

## Documentation & Commandes utiles

* **Architecture & Règles de gestion :** [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
* **Authentification, Sessions & JWT :** [`docs/AUTHENTIFICATION_ET_SESSIONS.md`](./docs/AUTHENTIFICATION_ET_SESSIONS.md)
* **Créer une nouvelle migration SQL :** `npx supabase migration new <nom_migration>`
* **Appliquer les migrations en production :** `npx supabase db push --remote`
* **Régénérer les types TypeScript :** `npx supabase gen types typescript --remote > src/types/database.types.ts`
* **Vérifier le build de production :** `npm run build`

## Droits d'auteur
© 2026 — Tous droits réservés. Ce dépôt est rendu public uniquement à des fins de démonstration et d'évaluation de compétences.
