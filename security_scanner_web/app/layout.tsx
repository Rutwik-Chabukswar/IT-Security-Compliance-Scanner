import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'IT Security & Compliance Scanner',
  description: 'Real-time cybersecurity audit dashboard — system info, port scanning, process monitoring, password strength analysis, and PDF report generation.',
  keywords: ['cybersecurity', 'IT audit', 'port scanner', 'security compliance', 'Python', 'Flask'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
