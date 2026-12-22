# Guide Technique : Authentification, Sessions & JWT (Next.js + Supabase)

Ce document explique le fonctionnement interne de la sécurité et de la gestion des sessions dans **KajyBudge**.

---

## 1. Le problème fondamental dans Next.js (App Router)

Dans une application React classique (SPA), tout le code s'exécute uniquement dans le **navigateur** de l'utilisateur.
Dans **Next.js (App Router)**, le code s'exécute dans **deux environnements séparés** :
1. **Le Navigateur (Client) :** Interactions utilisateur, formulaires (`'use client'`).
2. **Le Serveur Next.js (Server) :** Rendu des pages avant envoi au navigateur (Server Components) et mutations sécurisées (Server Actions).

**Conséquence :** Le serveur Next.js ne peut pas lire le `localStorage` du navigateur. Pour que le navigateur et le serveur partagent la preuve que l'utilisateur est connecté, on utilise obligatoirement des **Cookies HTTP**.

---

## 2. Qu'est-ce qu'un JWT et une Session ici ?

Lorsqu'un utilisateur se connecte avec son email et mot de passe, Supabase Auth valide les identifiants dans `auth.users` et génère une **session** composée de deux jetons :

* **`access_token` (JWT - JSON Web Token) :**
  * C'est un jeton signé cryptographiquement par Supabase qui contient l'identité de l'utilisateur (`sub` = `user_id`) et son rôle (`authenticated`).
  * Sa durée de vie est courte (par défaut **1 heure**) pour limiter les risques en cas de vol.
* **`refresh_token` :**
  * Un jeton à durée de vie longue qui permet de demander silencieusement un nouveau `access_token` (JWT) lorsque l'heure est écoulée, sans déconnecter l'utilisateur.

Grâce au package **`@supabase/ssr`**, ces deux jetons sont automatiquement stockés et synchronisés dans les **Cookies** du navigateur.

---

## 3. Rôle des 3 fichiers de configuration (`src/lib/supabase/` & `middleware.ts`)

| Fichier | Environnement | Rôle exact |
| :--- | :--- | :--- |
| **`src/lib/supabase/client.ts`** | Navigateur (`Client Components`) | Utilisé lors du clic sur "Se connecter" ou "S'inscrire". Envoie les identifiants à Supabase et stocke le JWT reçu dans les cookies. |
| **`src/middleware.ts`** *(+ `lib/supabase/middleware.ts`)* | Intermédiaire (entre chaque requête et le serveur) | **Le gardien de l'application.** Il intercepte chaque navigation, rafraîchit le JWT s'il a expiré, et redirige vers `/login` si l'utilisateur n'est pas authentifié. |
| **`src/lib/supabase/server.ts`** | Serveur Next.js (`Server Components` / `Actions`) | Lit le cookie de session transmis par le middleware pour récupérer l'utilisateur connecté et interroger PostgreSQL en son nom. |

---

## 4. Cycle de vie complet d'une requête sécurisée

1. **Connexion (`/login`) :** L'utilisateur soumet le formulaire → `client.ts` appelle `supabase.auth.signInWithPassword()` → Supabase renvoie le JWT → `@supabase/ssr` l'écrit dans un Cookie.
2. **Accès à une page privée (`/dashboard`) :** Le navigateur envoie automatiquement ses Cookies avec la requête HTTP.
3. **Vérification par le Middleware :**
   * `src/middleware.ts` intercepte la requête *avant* l'affichage de la page.
   * Il appelle **`supabase.auth.getUser()`**.
   * *Règle de sécurité importante :* On utilise toujours `getUser()` côté serveur (qui vérifie l'authenticité du JWT directement auprès des serveurs Supabase) et **jamais** `getSession()` (qui lit juste le cookie sans vérifier s'il a été falsifié).
4. **Filtrage automatique en Base de Données (RLS) :**
   * `server.ts` envoie la requête SQL (ex: `select * from transactions`) accompagnée du JWT dans les en-têtes.
   * PostgreSQL décode le JWT, extrait le `user_id` via la fonction **`auth.uid()`**, et applique la politique RLS (`auth.uid() = user_id`). L'utilisateur ne reçoit strictement que ses propres données.
