'use client'
import { useState, useEffect, useCallback } from 'react'
import { Navbar } from '@/components/Navbar'

interface Lead {
  id: string
  ebayUrl: string
  watchBrand: string
  watchModel: string
  askingPrice: number
  sellerName?: string
  sellerEmail?: string
  sellerPhone?: string
  notes?: string
  status: string
  contactedAt?: string
  createdAt: string
}

const STATUSES = ['Not Contacted', 'Contacted', 'In Negotiation', 'Consigned', 'Declined', 'Sold']
const STATUS_COLORS: Record<string, string> = {
  'Not Contacted': 'bg-zinc-700 text-zinc-300',
  Contacted: 'bg-blue-900 text-blue-200',
  'In Negotiation': 'bg-yellow-900 text-yellow-200',
  Consigned: 'bg-green-900 text-green-200',
  Declined: 'bg-red-900 text-red-200',
  Sold: 'bg-purple-900 text-purple-200',
}

const EMPTY_FORM = {
  ebayUrl: '',
  watchBrand: '',
  watchModel: '',
  askingPrice: '',
  sellerName: '',
  sellerEmail: '',
  sellerPhone: '',
  notes: '',
  status: 'Not Contacted',
}

export default function ConsignmentPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [filter, setFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [search, setSearch] = useState('')

  const fetchLeads = useCallback(async () => {
    const res = await fetch('/api/consignment')
    const data = await res.json()
    setLeads(data)
  }, [])

  useEffect(() => { fetchLeads() }, [fetchLeads])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const body = { ...form, askingPrice: parseFloat(form.askingPrice) }
    if (editingId) {
      await fetch(`/api/consignment/${editingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
    } else {
      await fetch('/api/consignment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
    }
    setForm(EMPTY_FORM)
    setEditingId(null)
    setShowForm(false)
    fetchLeads()
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this lead?')) return
    await fetch(`/api/consignment/${id}`, { method: 'DELETE' })
    fetchLeads()
  }

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/consignment/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    fetchLeads()
  }

  function startEdit(lead: Lead) {
    setForm({
      ebayUrl: lead.ebayUrl,
      watchBrand: lead.watchBrand,
      watchModel: lead.watchModel,
      askingPrice: lead.askingPrice.toString(),
      sellerName: lead.sellerName || '',
      sellerEmail: lead.sellerEmail || '',
      sellerPhone: lead.sellerPhone || '',
      notes: lead.notes || '',
      status: lead.status,
    })
    setEditingId(lead.id)
    setShowForm(true)
  }

  const filtered = leads.filter((l) => {
    const matchesFilter = filter === 'All' || l.status === filter
    const matchesSearch =
      !search ||
      l.watchBrand.toLowerCase().includes(search.toLowerCase()) ||
      l.watchModel.toLowerCase().includes(search.toLowerCase()) ||
      (l.sellerName || '').toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  return (
    <div className="min-h-screen bg-zinc-950">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-white">Consignment Tracker</h1>
            <p className="text-zinc-500 text-sm mt-0.5">{leads.length} total leads</p>
          </div>
          <button
            onClick={() => { setForm(EMPTY_FORM); setEditingId(null); setShowForm(true) }}
            className="bg-white text-black text-sm font-semibold px-4 py-2 rounded-lg hover:bg-zinc-200 transition-colors"
          >
            + Add Lead
          </button>
        </div>

        {/* Filters + Search */}
        <div className="flex flex-wrap gap-2 mb-6">
          <input
            type="text"
            placeholder="Search brand, model, seller..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 flex-1 min-w-48"
          />
          {['All', ...STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
                filter === s ? 'bg-white text-black font-semibold' : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Modal Form */}
        {showForm && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-white">{editingId ? 'Edit Lead' : 'New Lead'}</h2>
                  <button onClick={() => setShowForm(false)} className="text-zinc-500 hover:text-white">✕</button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <input
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
                    placeholder="eBay URL *"
                    value={form.ebayUrl}
                    onChange={(e) => setForm({ ...form, ebayUrl: e.target.value })}
                    required
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
                      placeholder="Brand *"
                      value={form.watchBrand}
                      onChange={(e) => setForm({ ...form, watchBrand: e.target.value })}
                      required
                    />
                    <input
                      className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
                      placeholder="Model *"
                      value={form.watchModel}
                      onChange={(e) => setForm({ ...form, watchModel: e.target.value })}
                      required
                    />
                  </div>
                  <input
                    type="number"
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
                    placeholder="Asking Price ($) *"
                    value={form.askingPrice}
                    onChange={(e) => setForm({ ...form, askingPrice: e.target.value })}
                    required
                  />
                  <input
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
                    placeholder="Seller Name"
                    value={form.sellerName}
                    onChange={(e) => setForm({ ...form, sellerName: e.target.value })}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
                      placeholder="Seller Email"
                      value={form.sellerEmail}
                      onChange={(e) => setForm({ ...form, sellerEmail: e.target.value })}
                    />
                    <input
                      className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
                      placeholder="Seller Phone"
                      value={form.sellerPhone}
                      onChange={(e) => setForm({ ...form, sellerPhone: e.target.value })}
                    />
                  </div>
                  <select
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                  <textarea
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none resize-none"
                    placeholder="Notes"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  />
                  <div className="flex gap-3 pt-2">
                    <button
                      type="submit"
                      className="flex-1 bg-white text-black font-semibold py-2 rounded-lg hover:bg-zinc-200 transition-colors text-sm"
                    >
                      {editingId ? 'Save Changes' : 'Add Lead'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="px-4 py-2 rounded-lg border border-zinc-700 text-zinc-400 hover:text-white text-sm transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Leads list */}
        <div className="space-y-3">
          {filtered.length === 0 && (
            <div className="text-center py-16 text-zinc-600">No leads found.</div>
          )}
          {filtered.map((lead) => (
            <div key={lead.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-semibold text-white">
                      {lead.watchBrand} {lead.watchModel}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[lead.status]}`}>
                      {lead.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap text-sm text-zinc-400 mb-2">
                    <span className="text-green-400 font-medium">${lead.askingPrice.toLocaleString()}</span>
                    {lead.sellerName && <span>👤 {lead.sellerName}</span>}
                    {lead.sellerEmail && <span>✉️ {lead.sellerEmail}</span>}
                    {lead.sellerPhone && <span>📞 {lead.sellerPhone}</span>}
                  </div>
                  {lead.notes && <p className="text-xs text-zinc-500 mb-2">{lead.notes}</p>}
                  <a
                    href={lead.ebayUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-400 hover:text-blue-300 truncate block max-w-md"
                  >
                    {lead.ebayUrl}
                  </a>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <select
                    value={lead.status}
                    onChange={(e) => updateStatus(lead.id, e.target.value)}
                    className="bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1 text-xs text-white focus:outline-none"
                  >
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                  <div className="flex gap-1">
                    <button
                      onClick={() => startEdit(lead)}
                      className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs px-2 py-1 rounded transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(lead.id)}
                      className="bg-zinc-800 hover:bg-red-900 text-zinc-500 hover:text-red-300 text-xs px-2 py-1 rounded transition-colors"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
