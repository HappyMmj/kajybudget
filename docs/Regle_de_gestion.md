
1. Utilisateurs et Profils (auth.users ↔ profiles)

• Règle 1 : Un utilisateur possède un et un seul profil (relation 1,1), créé automatiquement lors de son inscription (via un Trigger SQL sur auth.users).
• Règle 2 : La suppression d'un compte utilisateur entraîne la suppression en cascade (ON DELETE CASCADE) de son profil, de ses catégories, de ses transactions et de ses budgets.

2. Catégories (categories)

• Règle 3 : Une catégorie appartient à un seul utilisateur et possède un type strict : soit une dépense (expense), soit un revenu (income).
• Règle 4 : Un utilisateur ne peut pas créer deux catégories portant exactement le même nom pour le même type (contrainte d'unicité UNIQUE(user_id, name, type)).
• Règle 5 : On ne peut pas supprimer une catégorie si des transactions y sont encore rattachées (ON DELETE RESTRICT), ou alors son category_id passe à NULL (ON DELETE SET NULL) pour ne pas perdre l'historique financier.

3. Transactions (transactions)

• Règle 6 : Une transaction appartient à un seul utilisateur et est associée à une seule catégorie.
• Règle 7 : Le montant (amount) d'une transaction doit toujours être strictement positif (CHECK (amount > 0)). C'est la colonne type (expense ou income) qui détermine s'il faut l'ajouter ou le soustraire au solde.
• Règle 8 : Cohérence des types : une transaction de type expense doit obligatoirement être liée à une catégorie de type expense (et idem pour income).

4. Budgets (budgets)

• Règle 9 : Un budget ne peut être défini que sur une catégorie de type dépense (expense) (on ne plafonne pas ses revenus).
• Règle 10 : Pour un utilisateur donné, il ne peut y avoir qu'un seul plafond budgétaire par catégorie et par mois (contrainte UNIQUE(user_id, category_id, month)).
• Règle 11 : Le montant limite (limit_amount) doit être supérieur ou égal à 0 (CHECK (limit_amount >= 0)).

5. Calculs & Sécurité (RLS)

• Règle 12 : Le solde actuel n'est pas stocké en dur dans une table (pour éviter les erreurs de synchronisation) : il est calculé dynamiquement (Somme des revenus - Somme des dépenses).
• Règle 13 : Isolation totale : chaque requête est filtrée par auth.uid() = user_id (ou auth.uid() = id pour profiles).