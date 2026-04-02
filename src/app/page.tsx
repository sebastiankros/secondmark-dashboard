import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Navbar } from '@/components/Navbar'
import Link from 'next/link'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const [leads, chrono24] = await Promise.all([
    prisma.consignmentLead.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.chrono24Link.findMany({ orderBy: { createdAt: 'desc' } }),
  ])

  const byStatus = leads.reduce((acc, l) => {
    acc[l.status] = (acc[l.status] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const totalValue = leads.reduce((sum, l) => sum + l.askingPrice, 0)
  const consignedCount = leads.filter((l) => l.status === 'Consigned').length
  const recentLeads = leads.slice(0, 5)

  const statuses = ['Not Contacted', 'Contacted', 'In Negotiation', 'Consigned', 'Declined', 'Sold']
  const statusColors: Record<string, string> = {
    'Not Contacted': 'bg-zinc-700',
    Contacted: 'bg-blue-900',
    'In Negotiation': 'bg-yellow-900',
    Consigned: 'bg-green-900',
    Declined: 'bg-red-900',
    Sold: 'bg-purple-900',
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">
            Welcome back{session?.user?.name ? `, ${session.user.name}` : ''}
          </h1>
          <p className="text-zinc-500 text-sm mt-1">SecondMark Watch Co — Business Overview</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Leads" value={leads.length.toString()} sub="eBay consignments" />
          <StatCard label="Consigned" value={consignedCount.toString()} sub="Active inventory" />
          <StatCard
            label="Pipeline Value"
            value={`$${(totalValue / 1000).toFixed(0)}k`}
            sub="Total asking prices"
          />
          <StatCard label="Chrono24 Saved" value={chrono24.length.toString()} sub="Saved links" />
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-zinc-900 rounded-xl p-5 border border-zinc-800">
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wide mb-4">
              Pipeline Status
            </h2>
            <div className="space-y-2">
              {statuses.map((s) => (
                <div key={s} className="flex items-center justify-between">
                  <span className="text-sm text-zinc-300">{s}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[s]} text-zinc-200`}>
                    {byStatus[s] || 0}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-zinc-900 rounded-xl p-5 border border-zinc-800">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wide">Recent Leads</h2>
              <Link href="/consignment" className="text-xs text-zinc-500 hover:text-white transition-colors">
                View all →
              </Link>
            </div>
            <div className="space-y-3">
              {recentLeads.length === 0 && (
                <p className="text-zinc-600 text-sm">No leads yet. Add your first one.</p>
              )}
              {recentLeads.map((lead) => (
                <div key={lead.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-white">
                      {lead.watchBrand} {lead.watchModel}
                    </p>
                    <p className="text-xs text-zinc-500">{lead.status}</p>
                  </div>
                  <span className="text-sm text-zinc-300">${lead.askingPrice.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { href: '/consignment', label: 'Consignment Tracker', icon: '🔗' },
            { href: '/chrono24', label: 'Chrono24 Links', icon: '⌚' },
            { href: '/credentials', label: 'Credentials Vault', icon: '🔐' },
            { href: '/market', label: 'Market Intel', icon: '📈' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl p-4 transition-colors"
            >
              <div className="text-2xl mb-2">{item.icon}</div>
              <p className="text-sm font-medium text-white">{item.label}</p>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}

function StatCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
      <p className="text-xs text-zinc-500 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-white mt-1">{value}</p>
      <p className="text-xs text-zinc-600 mt-0.5">{sub}</p>
    </div>
  )
}
