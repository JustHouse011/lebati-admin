import { memo } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { count, money } from './selectors'

function colour(name: string, index: number) {
  if (/high|fail|expired|escalat/i.test(name)) return '#d95662'
  if (/pending|review|flagged|medium/i.test(name)) return '#bd8619'
  if (/complet|deliver|resolv|approv|verified/i.test(name)) return '#229b7c'
  return ['var(--chart-primary)', 'var(--chart-secondary)', 'var(--chart-muted)', 'var(--chart-comparison)', '#958465'][index % 5]
}
const compact = (value: number) => Intl.NumberFormat('en-ZA', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
export default memo(function ChartCanvas({ points, moneyValues, kind, onSelect }: {
  points: { name: string; value: number }[]; moneyValues: boolean; kind: 'bar' | 'trend' | 'distribution'; onSelect?: (name: string) => void
}) {
  const data = kind === 'trend' ? [...points].sort((a, b) => a.name.localeCompare(b.name)) : points
  const tip = <Tooltip formatter={(value) => moneyValues ? money(Number(value)) : count(Number(value))} contentStyle={{ background: 'var(--ui-surface)', color: 'var(--ui-text)', border: '1px solid var(--ui-border)', borderRadius: 12, fontSize: 12, boxShadow: '0 8px 24px #13223516' }} itemStyle={{ color: 'var(--ui-text)' }} />
  const axes = [<CartesianGrid key="grid" vertical={false} stroke="var(--ui-border)" strokeDasharray="3 5" />, <XAxis key="x" dataKey="name" tick={{ fontSize: 10, fill: 'var(--ui-muted)' }} axisLine={false} tickLine={false} minTickGap={20} tickFormatter={(value: string) => /^\d{4}-\d{2}$/.test(value) ? new Date(value + '-02').toLocaleDateString('en-ZA', { month: 'short' }) : value.length > 14 ? value.slice(0, 12) + '…' : value} />, <YAxis key="y" tick={{ fontSize: 10, fill: 'var(--ui-muted)' }} tickFormatter={compact} axisLine={false} tickLine={false} width={45} domain={[0, 'auto']} />]
  return <div className="sb-chart-frame"><ResponsiveContainer width="100%" height="100%" minWidth={0}>
    {kind === 'trend' ? <AreaChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>{axes}{tip}<Area dataKey="value" name={moneyValues ? 'ZAR' : 'Count'} type="monotone" stroke="var(--chart-primary)" strokeWidth={2.5} fill="var(--chart-primary)" fillOpacity={0.09} isAnimationActive={false} /></AreaChart> :
      kind === 'distribution' ? <PieChart>{tip}<Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 11 }} /><Pie data={data} dataKey="value" nameKey="name" innerRadius="52%" outerRadius="78%" paddingAngle={3} isAnimationActive={false}>{data.map((point, index) => <Cell key={point.name} fill={colour(point.name, index)} />)}</Pie></PieChart> :
        <BarChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>{axes}{tip}<Bar dataKey="value" name={moneyValues ? 'ZAR' : 'Count'} radius={[4, 4, 0, 0]} maxBarSize={40} stroke="var(--chart-outline)" strokeWidth={0.7} isAnimationActive={false} cursor={onSelect ? 'pointer' : undefined} onClick={(point) => onSelect?.(String(point.name))}>{data.map((point, index) => <Cell key={point.name} fill={colour(point.name, index)} />)}</Bar></BarChart>}
  </ResponsiveContainer></div>
})
