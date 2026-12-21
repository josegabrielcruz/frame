import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'frame — artwork automation',
  description: 'Server-side compositing templates. Template + data = artwork at any size.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
