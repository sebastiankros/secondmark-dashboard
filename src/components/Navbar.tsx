'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'

const nav = [
  { href: '/', label: 'Dashboard' },
  { href: '/consignment', label: 'Consignment' },
  { href: '/chrono24', label: 'Chrono24' },
  { href: '/credentials', label: 'Vault' },
  { href: '/market', label: 'Market Intel' },
]

export function Navbar() {
  const path = usePathname()
  return (
    <nav className="border-b border-zinc-800 bg-zinc-950 px-6 py-3 flex items-center justify-between sticky top-0 z-50">
      <div className="flex items-center gap-8">
        <Link href="/" className="text-white font-bold text-lg tracking-tight">
          SECONDMARK <span className="text-zinc-500 font-normal text-sm">HQ</span>
        </Link>
        <div className="hidden md:flex gap-1">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                path === item.href
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
      <button
        onClick={() => signOut({ callbackUrl: '/login' })}
        className="text-zinc-500 hover:text-white text-sm transition-colors"
      >
        Sign out
      </button>
    </nav>
  )
}
