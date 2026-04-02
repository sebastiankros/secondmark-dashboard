'use client'
import { useState, useEffect, useCallback } from 'react'
import { Navbar } from '@/components/Navbar'

interface Link {
  id: string
  url: string
  brand: string
  model: string
  price?: number
  notes?: string
  category?: string
  createdAt: string
}

const CATEGORIES = ['For Sale', 'Reference', 'Sold Comp', 'Watch to Buy']
const EMPTY_FORM = { url: '', brand: '', model: '', price: '', notes: '', category: 'For Sale' }

export default function Chrono24Page() {
  const [links, setLinks] = useState<Link[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('All')

  const fetchLinks = useCallback(async () => {
    const res = await fetch('/api/chrono24')
    setLinks(await res.json())
  }, [])

  useEffect(() => { fetchLinks() }, [fetchLinks])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const body = { ...form, price: form.price ? parseFloat(form.price) : null }
    if (editingId) {
      await fetch(`/api/chrono24/${editingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
    } else {
      await fetch('/api/chrono24', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
    }
    setForm(EMPTY_FORM)
    setEditingId(null)
    setShowForm(false)
    fetchLinks()
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete?')) return
    await fetch(`/api/chrono24/${id}`, { method: 'DELETE' })
    fetchLinks()
  }

  function startEdit(link: Link) {
    setForm({
      url: link.url,
      brand: link.brand,
      model: link.model,
      price: link.price?.toString() || '',
      notes: link.notes || '',
      category: link.category || 'For Sale',
    })
    setEditingId(link.id)
    setShowForm(true)
  }

  const filtered = links.filter((l) => {
    const matchesCat = filterCat === 'All' || l.category === filterCat
    const matchesSearch =
      !search ||
      l.brand.toLowerCase().includes(search.toLowerCase()) ||
      l.model.toLowerCase().includes(search.toLowerCase())
    return matchesCat && matchesSearch
  })

  const catColors: Record<string, string> = {
    'For Sale': 'bg-blue-900 text-blue-200',
    Reference: 'bg-zinc-700 text-zinc-300',
    'Sold Comp': 'bg-purple-900 text-purple-200',
    'Watch to Buy': 'bg-green-900 text-green-200',
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-white">Chrono24 Links</h1>
            <p className="text-zinc-500 text-sm mt-0.5">{links.length} saved listings</p>
          </div>
          <button
            onClick={() => { setForm(EMPTY_FORM); setEditingId(null); setShowForm(true) }}
            className="bg-white text-black text-sm font-semibold px-4 py-2 rounded-lg hover:bg-zinc-200 transition-colors"
          >
            + Add Link
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <input
            type="text"
            placeholder="Search brand or model..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-sm text-white placeholder-zinc-600 focus:outline-none flex-1 min-w-48"
          />
          {['All', ...CATEGORIES].map((c) => (
            <button
              key={c}
              onClick={() => setFilterCat(c)}
              className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
                filterCat === c ? 'bg-white text-black font-semibold' : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-md">
              <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-white">{editingId ? 'Edit Link' : 'Save Link'}</h2>
                  <button onClick={() => setShowForm(false)} className="text-zinc-500 hover:text-white">✕</button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <input
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
                    placeholder="Chrono24 URL *"
                    value={form.url}
                    onChange={(e) => setForm({ ...form, url: e.target.value })}
                    required
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
                      placeholder="Brand *"
                      value={form.brand}
                      onChange={(e) => setForm({ ...form, brand: e.target.value })}
                      required
                    />
                    <input
                      className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
                      placeholder="Model *"
                      value={form.model}
                      onChange={(e) => setForm({ ...form, model: e.target.value })}
                      required
                    />
                  </div>
                  <input
                    type="number"
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
                    placeholder="Price ($)"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                  <select
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                  <textarea
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none resize-none"
                    placeholder="Notes"
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  />
                  <div className="flex gap-3 pt-1">
                    <button type="submit" className="flex-1 bg-white text-black font-semibold py-2 rounded-lg hover:bg-zinc-200 transition-colors text-sm">
                      {editingId ? 'Save' : 'Add'}
                    </button>
                    <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-zinc-700 text-zinc-400 hover:text-white text-sm transition-colors">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.length === 0 && (
            <div className="col-span-3 text-center py-16 text-zinc-600">No links saved yet.</div>
          )}
          {filtered.map((link) => (
            <div key={link.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold text-white text-sm">{link.brand} {link.model}</p>
                  {link.price && <p className="text-green-400 text-sm">${link.price.toLocaleString()}</p>}
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${catColors[link.category || 'For Sale'] || 'bg-zinc-700 text-zinc-300'}`}>
                  {link.category}
                </span>
              </div>
              {link.notes && <p className="text-xs text-zinc-500 mb-2">{link.notes}</p>}
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-400 hover:text-blue-300 truncate block mb-3"
              >
                {link.url}
              </a>
              <div className="flex gap-1">
                <button onClick={() => startEdit(link)} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs px-2 py-1 rounded transition-colors">Edit</button>
                <button onClick={() => handleDelete(link.id)} className="bg-zinc-800 hover:bg-red-900 text-zinc-500 hover:text-red-300 text-xs px-2 py-1 rounded transition-colors">✕</button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
