
'use client'
// Courbe SVG lissée avec dégradé (Évolution du Solde Net cumulé)


import { MonthlyStatPoint } from './IncomeExpenseChart'

interface NetBalanceChartProps {
  data: MonthlyStatPoint[]
  currency: string
  periodSubtitle: string
}

export default function NetBalanceChart({
  data,
  currency,
  periodSubtitle,
}: NetBalanceChartProps) {
  const formatShort = (val: number) => {
    const abs = Math.abs(val)
    const sign = val < 0 ? '-' : ''
    if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M`
    if (abs >= 1_000) return `${sign}${Math.round(abs / 1_000)}k`
    return String(Math.round(val))
  }

  const formatFull = (val: number) =>
    `${new Intl.NumberFormat('fr-FR').format(Math.round(val))} ${currency}`

  // Dimensions internes du canevas SVG
  const width = 520
  const height = 210
  const padLeft = 48
  const padRight = 24
  const padTop = 24
  const padBottom = 28

  const plotW = width - padLeft - padRight
  const plotH = height - padTop - padBottom

  const values = data.map((d) => d.netBalance)
  const rawMin = Math.min(0, ...values)
  const rawMax = Math.max(1, ...values)
  const range = rawMax - rawMin || 1

  const getX = (index: number) => {
    if (data.length <= 1) return padLeft + plotW / 2
    return padLeft + (index / (data.length - 1)) * plotW
  }

  const getY = (value: number) => {
    return padTop + plotH - ((value - rawMin) / range) * plotH
  }

  const points = data.map((d, i) => ({
    ...d,
    x: getX(i),
    y: getY(d.netBalance),
  }))

  // Tracé de la ligne et de la zone remplie sous la courbe
  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ')

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
          padTop + plotH
        ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : ''

  const yTicks = [1, 0.75, 0.5, 0.25, 0].map((ratio) => ({
    value: rawMin + range * ratio,
    y: padTop + plotH * (1 - ratio),
  }))

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between">
      {/* En-tête + Légende */}
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            Évolution du Solde Net
          </h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
            {periodSubtitle}
          </p>
        </div>

        <span className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-slate-300">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          Solde Net
        </span>
      </div>

      {/* Graphique SVG responsive */}
      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-64 overflow-visible"
          role="img"
          aria-label="Courbe d'évolution du solde net"
        >
          <defs>
            <linearGradient id="netBalanceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grille horizontale + graduations Y */}
          {yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                stroke="currentColor"
                strokeDasharray="3 3"
                className="text-gray-100 dark:text-slate-800"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 3}
                textAnchor="end"
                className="fill-gray-400 dark:fill-slate-500 text-[10px]"
              >
                {formatShort(tick.value)}
              </text>
            </g>
          ))}

          {/* Zone dégradée sous la courbe */}
          {areaPath && <path d={areaPath} fill="url(#netBalanceFill)" />}

          {/* Courbe principale */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#10b981"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Points, étiquettes de valeur et mois sur l'axe X */}
          {points.map((p) => (
            <g key={p.monthKey} className="group">
              {/* Étiquette de valeur au-dessus du point */}
              <text
                x={p.x}
                y={p.y - 10}
                textAnchor="middle"
                className="fill-gray-600 dark:fill-slate-300 text-[10px] font-semibold"
              >
                {formatShort(p.netBalance)}
              </text>

              {/* Point sur la courbe */}
              <circle
                cx={p.x}
                cy={p.y}
                r="4.5"
                fill="#10b981"
                stroke="#ffffff"
                strokeWidth="2"
                className="dark:stroke-slate-900"
              >
                <title>
                  {p.label} : {formatFull(p.netBalance)}
                </title>
              </circle>

              {/* Libellé du mois sur l'axe X */}
              <text
                x={p.x}
                y={height - 6}
                textAnchor="middle"
                className="fill-gray-500 dark:fill-slate-400 text-[11px] font-medium"
              >
                {p.shortLabel}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  )
}
