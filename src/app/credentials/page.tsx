'use client'
import { useState, useEffect, useCallback } from 'react'
import { Navbar } from '@/components/Navbar'

interface Credential {
  id: string
  platform: string
  username: string
  password: string
  url?: string
  notes?: string
  category?: string
  createdAt: string
}

const CATEGORIES = ['Watch Platform', 'Social Media', 'Banking', 'Shipping', 'Email', 'Other']
const EMPTY_FORM = { platform: '', username: '', password: '', url: '', notes: '', category: 'Watch Platform' }

export default function CredentialsPage() {
  const [creds, setCreds] = useState<Credential[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [revealed, setRevealed] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState('')

  const fetchCreds = useCallback(async () => {
    const res = await fetch('/api/credentials')
    setCreds(await res.json())
  }, [])

  useEffect(() => { fetchCreds() }, [fetchCreds])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (editingId) {
      await fetch(`/api/credentials/${editingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
    } else {
      await fetch('/api/credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
    }
    setForm(EMPTY_FORM)
    setEditingId(null)
    setShowForm(false)
    fetchCreds()
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this credential?')) return
    await fetch(`/api/credentials/${id}`, { method: 'DELETE' })
    fetchCreds()
  }

  function toggleReveal(id: string) {
    setRevealed((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text)
  }

  function startEdit(cred: Credential) {
    setForm({
      platform: cred.platform,
      username: cred.username,
      password: cred.password,
      url: cred.url || '',
      notes: cred.notes || '',
      category: cred.category || 'Other',
    })
    setEditingId(cred.id)
    setShowForm(true)
  }

  const grouped = CATEGORIES.reduce((acc, cat) => {
    const items = creds.filter(
      (c) =>
        (c.category || 'Other') === cat &&
        (!search ||
          c.platform.toLowerCase().includes(search.toLowerCase()) ||
          c.username.toLowerCase().includes(search.toLowerCase()))
    )
    if (items.length > 0) acc[cat] = items
    return acc
  }, {} as Record<string, Credential[]>)

  return (
    <div className="min-h-screen bg-zinc-950">
      <Navbar />
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-white">Credentials Vault</h1>
            <p className="text-zinc-500 text-sm mt-0.5">
              {creds.length} stored credentials
            </p>
          </div>
          <button
            onClick={() => { setForm(EMPTY_FORM); setEditingId(null); setShowForm(true) }}
            className="bg-white text-black text-sm font-semibold px-4 py-2 rounded-lg hover:bg-zinc-200 transition-colors"
          >
            + Add
          </button>
        </div>

        <div className="mb-6">
          <input
            type="text"
            placeholder="Search platform or username..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600 focus:outline-none"
          />
        </div>

        {showForm && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-md">
              <div className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-white">{editingId ? 'Edit Credential' : 'Add Credential'}</h2>
                  <button onClick={() => setShowForm(false)} className="text-zinc-500 hover:text-white">✕</button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-3">
                  <input
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
                    placeholder="Platform name *"
                    value={form.platform}
                    onChange={(e) => setForm({ ...form, platform: e.target.value })}
                    required
                  />
                  <input
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
                    placeholder="Username / Email *"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    required
                  />
                  <input
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
                    placeholder="Password *"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                  />
                  <input
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
                    placeholder="URL (optional)"
                    value={form.url}
                    onChange={(e) => setForm({ ...form, url: e.target.value })}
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

        <div className="space-y-6">
          {Object.keys(grouped).length === 0 && (
            <div className="text-center py-16 text-zinc-600">No credentials saved yet.</div>
          )}
          {Object.entries(grouped).map(([cat, items]) => (
            <div key={cat}>
              <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-3">{cat}</h2>
              <div className="space-y-2">
                {items.map((cred) => (
                  <div key={cred.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-white text-sm">{cred.platform}</span>
                          {cred.url && (
                            <a href={cred.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 hover:text-blue-300">↗</a>
                          )}
                        </div>
                        <div className="flex items-center gap-3 flex-wrap text-sm">
                          <button
                            onClick={() => copyToClipboard(cred.username)}
                            className="text-zinc-300 hover:text-white transition-colors"
                            title="Click to copy"
                          >
                            {cred.username}
                          </button>
                          <span className="text-zinc-600">•</span>
                          <button
                            onClick={() => copyToClipboard(cred.password)}
                            className="text-zinc-400 hover:text-white font-mono transition-colors"
                            title="Click to copy"
                          >
                            {revealed.has(cred.id) ? cred.password : '••••••••'}
                          </button>
                          <button
                            onClick={() => toggleReveal(cred.id)}
                            className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
                          >
                            {revealed.has(cred.id) ? 'hide' : 'show'}
                          </button>
                        </div>
                        {cred.notes && <p className="text-xs text-zinc-600 mt-1">{cred.notes}</p>}
                      </div>
                      <div className="flex gap-1 ml-4">
                        <button onClick={() => startEdit(cred)} className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs px-2 py-1 rounded transition-colors">Edit</button>
                        <button onClick={() => handleDelete(cred.id)} className="bg-zinc-800 hover:bg-red-900 text-zinc-500 hover:text-red-300 text-xs px-2 py-1 rounded transition-colors">✕</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
