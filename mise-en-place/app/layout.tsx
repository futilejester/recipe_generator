import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Mise en Place — AI Recipe Assistant',
  description: 'Enter the ingredients you have and get AI-generated recipe suggestions with step-by-step instructions.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
