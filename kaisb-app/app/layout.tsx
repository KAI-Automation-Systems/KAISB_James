import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { NavBar } from '@/components/layout/NavBar'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Toast } from '@/components/ui/Toast'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'KAISB — KAI Scope Builder',
  description: 'Internal scope generation tool',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} flex min-h-screen flex-col bg-gray-950 text-gray-100`}>
        <NavBar />
        <div className="flex-1">{children}</div>
        <Toast />
        <ConfirmDialog />
      </body>
    </html>
  )
}
