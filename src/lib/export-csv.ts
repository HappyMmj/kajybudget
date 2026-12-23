// Fonction unique exportTransactionsToCSV() utilisée dans /statistiques ET /parametres

export interface ExportableTransaction {
  date: string
  type: 'expense' | 'income'
  amount: number
  description: string | null
  categories: {
    name: string
  } | null
}

export function exportTransactionsToCSV(
  transactions: ExportableTransaction[],
  currency: string,
  filename = 'kajybudge_transactions.csv'
) {
  const headers = [
    'Date',
    'Type',
    'Catégorie',
    'Description',
    `Montant (${currency})`,
  ]

  const rows = transactions.map((t) => [
    t.date,
    t.type === 'income' ? 'Revenu' : 'Dépense',
    `"${(t.categories?.name || 'Sans catégorie').replace(/"/g, '""')}"`,
    `"${(t.description || '').replace(/"/g, '""')}"`,
    t.type === 'income' ? t.amount : -t.amount,
  ])

  const csvContent =
    '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
