import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'FRAME — panel artwork editor',
  description: 'Server-side compositing templates. Template + data = panel artwork at any size.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
