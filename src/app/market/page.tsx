'use client'
import { useState, useCallback } from 'react'
import { Navbar } from '@/components/Navbar'

interface WatchTrend {
  brand: string
  model: string
  ref: string
  marketPrice: string
  trend: string
  trendPct: string
  reason: string
  buyTarget: string
  tier: 'hot' | 'warm' | 'cool'
}

const TIER_STYLES = {
  hot: { badge: 'bg-red-900 text-red-200', border: 'border-red-900/40', label: '🔥 HOT' },
  warm: { badge: 'bg-yellow-900 text-yellow-200', border: 'border-yellow-900/30', label: '📈 WARM' },
  cool: { badge: 'bg-blue-900 text-blue-200', border: 'border-blue-900/30', label: '📊 COOL' },
}

export default function MarketPage() {
  const [trends, setTrends] = useState<WatchTrend[]>([])
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [filter, setFilter] = useState('All')

  const fetchTrends = useCallback(async () => {
    setLoading(true)
    const res = await fetch('/api/market')
    const data = await res.json()
    setTrends(data.trends)
    setUpdatedAt(data.updatedAt)
    setLoaded(true)
    setLoading(false)
  }, [])

  const filtered = filter === 'All' ? trends : trends.filter((t) => t.tier === filter.toLowerCase())

  return (
    <div className="min-h-screen bg-zinc-950">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-white">Market Intelligence</h1>
            <p className="text-zinc-500 text-sm mt-0.5">
              {updatedAt
                ? `Last refreshed: ${new Date(updatedAt).toLocaleTimeString()}`
                : 'Click refresh to load current market data'}
            </p>
          </div>
          <button
            onClick={fetchTrends}
            disabled={loading}
            className="bg-white text-black text-sm font-semibold px-4 py-2 rounded-lg hover:bg-zinc-200 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? (
              <>
                <span className="animate-spin">⟳</span> Loading...
              </>
            ) : (
              '⟳ Refresh Market Data'
            )}
          </button>
        </div>

        {!loaded && !loading && (
          <div className="text-center py-24">
            <p className="text-zinc-500 text-lg mb-2">Market data not loaded</p>
            <p className="text-zinc-600 text-sm">Hit refresh to see the hottest watches right now</p>
          </div>
        )}

        {loaded && (
          <>
            <div className="flex gap-2 mb-6">
              {['All', 'Hot', 'Warm', 'Cool'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
                    filter === f ? 'bg-white text-black font-semibold' : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {filtered.map((watch, i) => {
                const styles = TIER_STYLES[watch.tier]
                return (
                  <div
                    key={i}
                    className={`bg-zinc-900 border rounded-xl p-5 ${styles.border}`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-white">{watch.brand}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${styles.badge}`}>
                            {styles.label}
                          </span>
                        </div>
                        <p className="text-zinc-300 text-sm">{watch.model}</p>
                        <p className="text-zinc-500 text-xs font-mono">{watch.ref}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-semibold text-sm">{watch.marketPrice}</p>
                        <p
                          className={`text-sm font-medium ${
                            watch.trend === '↑' ? 'text-green-400' : watch.trend === '↓' ? 'text-red-400' : 'text-zinc-400'
                          }`}
                        >
                          {watch.trend} {watch.trendPct}
                        </p>
                      </div>
                    </div>
                    <p className="text-zinc-400 text-xs mb-3">{watch.reason}</p>
                    <div className="bg-zinc-800/60 rounded-lg px-3 py-2">
                      <span className="text-xs text-zinc-500">Buy target: </span>
                      <span className="text-xs text-green-400 font-medium">{watch.buyTarget}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
