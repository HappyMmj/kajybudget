# VolaTrack — Application de Suivi de Budget Personnel

Application web moderne permettant de suivre ses revenus, ses dépenses, de fixer des limites budgétaires par catégorie et de visualiser l'évolution de ses finances en temps réel.

## 1. Stack Technique

* **Frontend & Serveur (Fullstack) :** Next.js (App Router), React, TypeScript
* **Style & Interface :** Tailwind CSS
* **Base de données & Authentification :** Supabase (PostgreSQL)
* **Déploiement :** Vercel

---

## 2. Fonctionnalités & Écrans (6 pages)

1. **Connexion / Inscription (`/login`) :** Authentification sécurisée gérée par Supabase Auth.
2. **Tableau de bord (`/dashboard`) :** Vue d'ensemble avec 3 indicateurs clés (Solde actuel, Revenus du mois, Dépenses du mois), graphique de répartition et 5 dernières opérations.
3. **Transactions (`/transactions`) :** Historique complet avec barre de recherche, filtres (catégorie, mois) et modale d'ajout/modification/suppression.
4. **Budgets (`/budgets`) :** Définition de plafonds mensuels par catégorie avec barres de progression visuelles (vert, orange, rouge).
5. **Catégories (`/categories`) :** Gestion des catégories personnalisées séparées en *Dépenses* et *Revenus*.
6. **Statistiques (`/statistiques`) :** Graphiques comparatifs (Revenus vs Dépenses sur 6 mois) et évolution du solde net.
7. **Paramètres (`/parametres`) :** Gestion du profil, choix de la devise (ex: MGA / Ariary), thème (Clair/Sombre) et export CSV.

---

## 3. Architecture de la Base de Données (Supabase / PostgreSQL)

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

## 4. Sécurité (Row Level Security)

Toutes les tables activent le **RLS (Row Level Security)** de Supabase avec la politique `auth.uid() = user_id` afin que chaque utilisateur ne puisse accéder qu'à ses propres données financières.

---

## 5. Variables d'environnement requises (`.env.local`)

```env
NEXT_PUBLIC_SUPABASE_URL=votre_url_projet_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_publique_anon_supabase
```
