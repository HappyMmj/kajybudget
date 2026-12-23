# Architecture & Règles de Gestion — KajyBudge

## 1. Décisions Techniques
* **Migrations versionnées :** Le schéma PostgreSQL est géré via la Supabase CLI (`supabase/migrations/`) afin de garder la base de données synchronisée avec Git et faciliter les évolutions futures (`init_kajybudge_schema.sql`, `add_delete_user_function.sql`).
* **Typage strict :** Les interfaces TypeScript sont générées automatiquement depuis la base de données dans `src/types/database.types.ts`.
* **Sécurité :** Row Level Security (RLS) activé sur toutes les tables (`auth.uid() = user_id`), complété par une fonction RPC `delete_own_account()` (`SECURITY DEFINER`) permettant à l'utilisateur de supprimer son propre compte en cascade.
* **Optimisation SSR :** Mise en cache de la requête utilisateur/profil par cycle de rendu via `React.cache` (`getCurrentUserProfile` dans `src/lib/supabase/server.ts`) et rendu dynamique explicite (`await connection()`).

---

## 2. Schéma de la Base de Données (Supabase / PostgreSQL)

L'authentification repose sur la table interne `auth.users` de Supabase. Les données applicatives sont réparties dans **4 tables** :

### `profiles` (Préférences utilisateur)

| Colonne | Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` (PK) | Lié à `auth.users.id` |
| `full_name` | `text` | Nom complet de l'utilisateur |
| `currency` | `text` | Devise par défaut (ex: `MGA`) |
| `theme` | `text` | Préférence d'affichage (`light` ou `dark`) |

### `categories` (Étiquettes de classement)

| Colonne | Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` (PK) | Identifiant unique de la catégorie |
| `user_id` | `uuid` (FK) | Référence vers `auth.users.id` |
| `name` | `text` | Nom (ex: *Alimentation*, *Transport*) |
| `type` | `text` | `'expense'` (dépense) ou `'income'` (revenu) |
| `icon` | `text` | Nom de l'icône et couleur associée |

### `transactions` (Mouvements financiers)

| Colonne | Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` (PK) | Identifiant unique de la transaction |
| `user_id` | `uuid` (FK) | Référence vers `auth.users.id` |
| `category_id` | `uuid` (FK) | Référence vers `categories.id` |
| `amount` | `numeric` | Montant de l'opération |
| `type` | `text` | `'expense'` ou `'income'` |
| `description` | `text` | Libellé ou note courte |
| `date` | `date` | Date de l'opération |

### `budgets` (Plafonds mensuels)

| Colonne | Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` (PK) | Identifiant unique du budget |
| `user_id` | `uuid` (FK) | Référence vers `auth.users.id` |
| `category_id` | `uuid` (FK) | Référence vers `categories.id` |
| `limit_amount` | `numeric` | Montant maximum autorisé |
| `month` | `text` | Période ciblée au format `YYYY-MM` |

---

## 3. Règles de Gestion

### 1. Utilisateurs et Profils (`auth.users` ↔ `profiles`)
* **Règle 1 :** Un utilisateur possède **un et un seul** profil (relation `1,1`), créé automatiquement lors de son inscription via un Trigger SQL (`on_auth_user_created`) sur `auth.users`, avec `MGA` comme devise par défaut et 4 catégories initiales (*Alimentation*, *Transport*, *Logement*, *Salaire*).
* **Règle 2 :** La suppression d'un compte utilisateur (via la fonction RPC `delete_own_account`) entraîne la suppression en cascade (`ON DELETE CASCADE`) de son profil, de ses catégories, de ses transactions et de ses budgets.

### 2. Catégories (`categories`)
* **Règle 3 :** Une catégorie appartient à un seul utilisateur et possède un type strict : soit une dépense (`expense`), soit un revenu (`income`).
* **Règle 4 :** Un utilisateur ne peut pas créer deux catégories portant exactement le même nom pour le même type (contrainte d'unicité `UNIQUE(user_id, name, type)`).
* **Règle 5 :** La suppression d'une catégorie passe la référence `category_id` des transactions rattachées à `NULL` (`ON DELETE SET NULL`) afin de préserver l'historique financier.

### 3. Transactions (`transactions`)
* **Règle 6 :** Une transaction appartient à un seul utilisateur et est associée à une catégorie.
* **Règle 7 :** Le montant (`amount`) d'une transaction doit toujours être **strictement positif** (`CHECK (amount > 0)`). C'est la colonne `type` (`expense` ou `income`) qui détermine s'il faut l'ajouter ou le soustraire au solde.
* **Règle 8 :** Cohérence des types : une transaction de type `expense` doit obligatoirement être liée à une catégorie de type `expense` (et idem pour `income`).

### 4. Budgets (`budgets`)
* **Règle 9 :** Un budget ne peut être défini que sur une catégorie de type **dépense (`expense`)** (on ne plafonne pas ses revenus).
* **Règle 10 :** Pour un utilisateur donné, il ne peut y avoir qu'**un seul plafond budgétaire par catégorie et par mois** (contrainte `UNIQUE(user_id, category_id, month)`).
* **Règle 11 :** Le montant limite (`limit_amount`) doit être supérieur ou égal à 0 (`CHECK (limit_amount >= 0)`).

### 5. Calculs & Sécurité (RLS)
* **Règle 12 :** Le **solde actuel** n'est pas stocké en dur dans une table (pour éviter les erreurs de synchronisation) : il est calculé dynamiquement (`Somme des revenus - Somme des dépenses`).
* **Règle 13 :** Isolation totale : chaque requête est filtrée par `auth.uid() = user_id` (ou `auth.uid() = id` pour `profiles`).

---

## 4. Architecture du Code (`src/`)
* **`src/app/(auth)/`** : Routes publiques d'authentification (`/login`).
* **`src/app/auth/callback/`** : Route API serveur échangeant le code email PKCE contre une session active.
* **`src/app/(dashboard)/`** : Espace privé protégé par le middleware (`layout.tsx` + 6 écrans : `/dashboard`, `/transactions`, `/budgets`, `/categories`, `/statistiques`, `/parametres`).
* **`src/components/`** : Composants modulaires découpés par domaine :
  * `auth/` : `AuthTabs`, `LoginForm`, `RegisterForm`, `ForgotPasswordForm`.
  * `layout/` : `Sidebar` (navigation responsive + déconnexion).
  * `ui/` : `StatCard`, `ThemeToggle` (composants réutilisables).
  * `categories/` : `CategoriesManager`, `CategoryModal`.
  * `transactions/` : `TransactionsManager`, `TransactionDrawer`.
  * `budgets/` : `BudgetsManager`, `BudgetModal`.
  * `statistiques/` : `StatisticsManager`, `IncomeExpenseChart`, `NetBalanceChart`.
  * `parametres/` : `SettingsManager`, `ChangePasswordModal`.
* **`src/lib/`** :
  * `supabase/` : Clients SSR séparés (`client.ts`, `server.ts`, `middleware.ts`).
  * `category-icons.ts` : Mapping centralisé des icônes et couleurs de catégories.
  * `export-csv.ts` : Utilitaire partagé d'export CSV (UTF-8 BOM, séparateur `;`).
* **`src/types/database.types.ts`** : Types TypeScript générés depuis PostgreSQL.

---

## 5. Journal d'avancement
* [x] **Étape 1 :** Initialisation Next.js 16 (`--src-dir`, TypeScript, Tailwind v4) et liaison Supabase CLI (`kajybudget-db`).
* [x] **Étape 2 :** Migration initiale `init_kajybudge_schema.sql` poussée en production et génération de `src/types/database.types.ts`.
* [x] **Étape 3 :** Installation des dépendances (`@supabase/ssr`, `@supabase/supabase-js`, `lucide-react`) et configuration des clients Supabase + Middleware.
* [x] **Étape 4 :** Interface d'authentification modulaire (`/login`, `/auth/callback`) et validation du trigger SQL de création de profil/catégories.
* [x] **Étape 5 :** Layout protégé `(dashboard)` (Sidebar, Déconnexion, Dark mode Tailwind v4 via `profiles.theme`, `StatCard`, `ThemeToggle` et `/dashboard` dynamique avec `await connection()`).
* [x] **Étape 6 :** Module Catégories (`/categories`) — Double panneau Dépenses/Revenus, recherche, sélecteur d'icônes et CRUD complet.
* [x] **Étape 7 :** Module Transactions (`/transactions`) — Historique paginé, filtres combinés (recherche, catégorie, mois) et modale CRUD.
* [x] **Étape 8 :** Module Budgets (`/budgets`) — Plafonds mensuels par catégorie, sélecteur Mois/Année, barres de progression et alertes.
* [x] **Étape 9 :** Module Statistiques (`/statistiques`) — Graphiques SVG/CSS natifs (Revenus vs Dépenses, Solde Net), Top Catégories et export CSV.
* [x] **Étape 10 :** Module Paramètres (`/parametres`) — Profil, devise (`MGA`/`EUR`/`USD`/`GBP`), thème Clair/Sombre, mot de passe, export CSV complet et suppression de compte (`delete_own_account`).
