-- 1. TABLE PROFILES
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  full_name text,
  currency text default 'MGA' not null,
  theme text default 'light' check (theme in ('light', 'dark')) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. TABLE CATEGORIES
create table public.categories (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  name text not null,
  type text check (type in ('expense', 'income')) not null,
  icon text default 'tag' not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, name, type)
);

-- 3. TABLE TRANSACTIONS
create table public.transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  category_id uuid references public.categories on delete set null,
  amount numeric check (amount > 0) not null,
  type text check (type in ('expense', 'income')) not null,
  description text,
  date date default current_date not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. TABLE BUDGETS
create table public.budgets (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  category_id uuid references public.categories on delete cascade not null,
  limit_amount numeric check (limit_amount >= 0) not null,
  month text not null, -- Format YYYY-MM
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, category_id, month)
);

-- 5. ACTIVATION DE LA SÉCURITÉ (RLS)
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;

-- Politiques RLS (Chaque utilisateur accède uniquement à ses données)
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Users can CRUD own categories" on public.categories for all using (auth.uid() = user_id);
create policy "Users can CRUD own transactions" on public.transactions for all using (auth.uid() = user_id);
create policy "Users can CRUD own budgets" on public.budgets for all using (auth.uid() = user_id);

-- 6. AUTOMATISATION À L'INSCRIPTION (TRIGGER)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  -- Création automatique du profil
  insert into public.profiles (id, full_name, currency)
  values (new.id, new.raw_user_meta_data->>'full_name', 'MGA');

  -- Création de catégories par défaut pour démarrer
  insert into public.categories (user_id, name, type, icon) values
    (new.id, 'Alimentation', 'expense', 'utensils'),
    (new.id, 'Transport', 'expense', 'car'),
    (new.id, 'Logement', 'expense', 'home'),
    (new.id, 'Salaire', 'income', 'wallet');

  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
