import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Live Session — KAISB',
}

export default function SessionLayout({ children }: { children: React.ReactNode }) {
  return children
}
