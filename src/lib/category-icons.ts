//Mapping centralisé des icônes + couleurs (réutilisable dans /transactions et /budgets !)

import {
  Utensils,
  Car,
  Home,
  Wallet,
  HeartPulse,
  ShoppingBag,
  Zap,
  Gamepad2,
  Laptop,
  Gift,
  TrendingUp,
  Tag,
  LucideIcon,
} from 'lucide-react'

export interface CategoryIconConfig {
  id: string
  label: string
  icon: LucideIcon
  bgClass: string
  textClass: string
}

export const CATEGORY_ICONS: CategoryIconConfig[] = [
  {
    id: 'utensils',
    label: 'Alimentation',
    icon: Utensils,
    bgClass: 'bg-amber-100 dark:bg-amber-950/60',
    textClass: 'text-amber-600 dark:text-amber-400',
  },
  {
    id: 'car',
    label: 'Transport',
    icon: Car,
    bgClass: 'bg-blue-100 dark:bg-blue-950/60',
    textClass: 'text-blue-600 dark:text-blue-400',
  },
  {
    id: 'home',
    label: 'Logement',
    icon: Home,
    bgClass: 'bg-indigo-100 dark:bg-indigo-950/60',
    textClass: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'gamepad',
    label: 'Loisirs',
    icon: Gamepad2,
    bgClass: 'bg-purple-100 dark:bg-purple-950/60',
    textClass: 'text-purple-600 dark:text-purple-400',
  },
  {
    id: 'heart',
    label: 'Santé',
    icon: HeartPulse,
    bgClass: 'bg-rose-100 dark:bg-rose-950/60',
    textClass: 'text-rose-600 dark:text-rose-400',
  },
  {
    id: 'shopping',
    label: 'Shopping',
    icon: ShoppingBag,
    bgClass: 'bg-cyan-100 dark:bg-cyan-950/60',
    textClass: 'text-cyan-600 dark:text-cyan-400',
  },
  {
    id: 'zap',
    label: 'Factures',
    icon: Zap,
    bgClass: 'bg-pink-100 dark:bg-pink-950/60',
    textClass: 'text-pink-600 dark:text-pink-400',
  },
  {
    id: 'wallet',
    label: 'Salaire',
    icon: Wallet,
    bgClass: 'bg-emerald-100 dark:bg-emerald-950/60',
    textClass: 'text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'laptop',
    label: 'Freelance',
    icon: Laptop,
    bgClass: 'bg-teal-100 dark:bg-teal-950/60',
    textClass: 'text-teal-600 dark:text-teal-400',
  },
  {
    id: 'gift',
    label: 'Cadeaux',
    icon: Gift,
    bgClass: 'bg-green-100 dark:bg-green-950/60',
    textClass: 'text-green-600 dark:text-green-400',
  },
  {
    id: 'trending',
    label: 'Investissement',
    icon: TrendingUp,
    bgClass: 'bg-lime-100 dark:bg-lime-950/60',
    textClass: 'text-lime-600 dark:text-lime-400',
  },
  {
    id: 'tag',
    label: 'Autre',
    icon: Tag,
    bgClass: 'bg-slate-100 dark:bg-slate-800',
    textClass: 'text-slate-600 dark:text-slate-400',
  },
]

export function getCategoryIcon(iconId: string): CategoryIconConfig {
  return (
    CATEGORY_ICONS.find((item) => item.id === iconId) ||
    CATEGORY_ICONS[CATEGORY_ICONS.length - 1]
  )
}
