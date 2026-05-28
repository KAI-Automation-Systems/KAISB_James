'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const links = [
  { href: '/scope', label: 'New Scope' },
  { href: '/history', label: 'History' },
] as const

export function NavBar() {
  const pathname = usePathname()

  return (
    <header className="border-b border-gray-800 bg-gray-900">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/scope" className="font-mono text-lg font-bold text-white">
          KAISB
        </Link>
        <div className="flex items-center gap-6">
          {links.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm text-gray-200 hover:text-white ${
                  isActive ? 'underline underline-offset-4' : ''
                }`}
              >
                {link.label}
              </Link>
            )
          })}
        </div>
      </nav>
    </header>
  )
}
