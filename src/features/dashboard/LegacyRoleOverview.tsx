import { motion } from 'framer-motion'
import { Download, ChevronDown } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
const HIGHLIGHT_COLOURS = ['#16836B', '#63758A', '#C34C4C', '#B88624']
type DashboardRole = 'Global Administrator' | 'Compliance Administrator' | 'Gambling Operator' | 'Authorised User'

type DemoUser = {
  name: string
  email: string
  role: DashboardRole
}

type DashboardMetric = {
  label: string
  value: string
  delta: string
  positive: boolean
}

const verificationTrend = [
  { name: 'Jan', total: 180, passes: 130, reviews: 22 },
  { name: 'Feb', total: 220, passes: 170, reviews: 31 },
  { name: 'Mar', total: 260, passes: 190, reviews: 36 },
  { name: 'Apr', total: 290, passes: 220, reviews: 44 },
  { name: 'May', total: 330, passes: 260, reviews: 49 },
  { name: 'Jun', total: 370, passes: 290, reviews: 54 },
]

const doorStatusData = [
  { name: 'Open', value: 46 },
  { name: 'Monitoring', value: 28 },
  { name: 'Restricted', value: 14 },
  { name: 'Manual review', value: 12 },
]

const operatorActivity = [
  { name: 'Cape Gold', checks: 120, completions: 96 },
  { name: 'Sunset Play', checks: 98, completions: 82 },
  { name: 'Ridge Resorts', checks: 84, completions: 68 },
  { name: 'Harbour Group', checks: 72, completions: 54 },
]

const approvalPipeline = [
  { name: 'Received', value: 42 },
  { name: 'Screening', value: 27 },
  { name: 'Review', value: 18 },
  { name: 'Approved', value: 10 },
  { name: 'Corrections', value: 7 },
]

export default function OverviewPage({ user }: { user: DemoUser }) {
  const metrics: DashboardMetric[] = user.role === 'Global Administrator'
    ? [
        { label: 'Total verifications', value: '1,284', delta: '+8.4%', positive: true },
        { label: 'Active restrictions', value: '74', delta: '-12%', positive: false },
        { label: 'Registered operators', value: '26', delta: '+3', positive: true },
        { label: 'Pending approvals', value: '18', delta: '+6%', positive: true },
      ]
    : user.role === 'Compliance Administrator'
      ? [
          { label: 'Restriction alerts', value: '42', delta: '+9%', positive: true },
          { label: 'Exceptions open', value: '12', delta: '-2%', positive: false },
          { label: 'Pending reviews', value: '08', delta: '+4%', positive: true },
          { label: 'Audit drift', value: '1.6%', delta: '-0.4%', positive: false },
        ]
      : user.role === 'Gambling Operator'
        ? [
            { label: 'Open checks', value: '18', delta: '+6%', positive: true },
            { label: 'Approved today', value: '32', delta: '+14%', positive: true },
            { label: 'Restrictions triggered', value: '04', delta: '-1', positive: false },
            { label: 'Response time', value: '3.2h', delta: '-0.5h', positive: true },
          ]
        : [
            { label: 'Assigned records', value: '12', delta: '+2', positive: true },
            { label: 'Approved actions', value: '34', delta: '+8%', positive: true },
            { label: 'Open tasks', value: '05', delta: '-1', positive: false },
            { label: 'Permitted scope', value: '3/4', delta: '+1', positive: true },
          ]

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-[var(--brand-link)]">Operational summary</p>
          <h2 className="mt-2 text-2xl font-light text-[#132235]">{user.role === 'Global Administrator' ? 'Platform oversight' : user.role === 'Compliance Administrator' ? 'Restriction monitoring' : user.role === 'Gambling Operator' ? 'Organisation overview' : 'Assigned activity'}</h2>
        </div>
        <button type="button" className="inline-flex items-center gap-2 border border-[#E7C375]/60 bg-[#FFF9F0] px-3 py-2 text-sm font-light text-[#132235]">
          <Download className="h-4 w-4" />
          Export report
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric, index) => (
          <motion.div key={metric.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="rounded-[24px] border border-slate-200 bg-white p-4 shadow-[0_12px_30px_rgba(16,34,53,0.03)]">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500">{metric.label}</span>
              <span className={`rounded-full px-2 py-1 text-[10px] font-light uppercase tracking-[0.16em] ${metric.positive ? 'bg-[#EAF8F3] text-[#16836B]' : 'bg-[#FEF3F3] text-[#C34C4C]'}`}>{metric.delta}</span>
            </div>
            <div className="mt-5 text-3xl font-light text-[#132235]">{metric.value}</div>
          </motion.div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_0.95fr]">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-[28px] border border-slate-200 bg-white p-5">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Performance</p>
              <h3 className="mt-2 text-xl font-light text-[#132235]">Verification activity</h3>
            </div>
            <button type="button" className="inline-flex items-center gap-2 border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600">Week <ChevronDown className="h-3.5 w-3.5" /></button>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer>
              <AreaChart data={verificationTrend}>
                <defs>
                  <linearGradient id="trendFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="var(--chart-primary)" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="var(--chart-primary)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="total" stroke="var(--chart-primary)" fill="url(#trendFill)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-[28px] border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Distribution</p>
              <h3 className="mt-2 text-xl font-light text-[#132235]">Door status</h3>
            </div>
            <span className="rounded-full bg-[#FFF7EC] px-2 py-1 text-[10px] font-light uppercase tracking-[0.18em] text-[#132235]">Live</span>
          </div>
          <div className="mt-4 h-52">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={doorStatusData} dataKey="value" nameKey="name" innerRadius={32} outerRadius={60} paddingAngle={4}>
                  {doorStatusData.map((entry, index) => <Cell key={entry.name} fill={HIGHLIGHT_COLOURS[index % HIGHLIGHT_COLOURS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 text-sm text-slate-700">
            {doorStatusData.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: HIGHLIGHT_COLOURS[index % HIGHLIGHT_COLOURS.length] }} />{item.name}</div>
                <span className="font-light text-[#132235]">{item.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
      {user.role === 'Global Administrator' ? (
        <div className="mt-6 grid gap-6 xl:grid-cols-[1.3fr_1.2fr]">
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-[28px] border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Operator activity</p>
                <h3 className="mt-2 text-xl font-light text-[#132235]">Verification activity</h3>
              </div>
            </div>
            <div className="h-52">
              <ResponsiveContainer>
                <BarChart data={operatorActivity}>
                  <CartesianGrid stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="checks" radius={[8, 8, 0, 0]} fill="var(--chart-primary)" />
                  <Bar dataKey="completions" radius={[8, 8, 0, 0]} fill="#16836B" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.section>
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-[28px] border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500">Pipeline</p>
                <h3 className="mt-2 text-xl font-light text-[#132235]">Onboarding approval</h3>
              </div>
            </div>
            <div className="h-52">
              <ResponsiveContainer>
                <BarChart data={approvalPipeline} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={90} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]} fill="#E7C375" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.section>
        </div>
      ) : null}
    </>
  )
}


