'use client'

import { useState } from 'react'
import axios from 'axios'

import IdleScreen from './components/IdleScreen'
import ScanningScreen from './components/ScanningScreen'
import ResultsDashboard from './components/ResultsDashboard'
import ErrorScreen from './components/ErrorScreen'
import Navbar from './components/Navbar'

// ─── Types ────────────────────────────────────────────────────────────────────

type ScanState = 'idle' | 'scanning' | 'success' | 'error'

// ─── State Controller ─────────────────────────────────────────────────────────

export default function Page() {
  const [scanState, setScanState] = useState<ScanState>('idle')
  const [scanData, setScanData] = useState<object | null>(null)
  const [password, setPassword] = useState<string>('')

  async function runScan() {
    setScanState('scanning')

    const MIN_SCAN_MS = 2000
    const minDelay = new Promise(resolve => setTimeout(resolve, MIN_SCAN_MS))

    try {
      const [response] = await Promise.all([
        axios.post(
          'http://localhost:5001/api/full-scan',
          { password },
          { timeout: 30_000, headers: { 'Content-Type': 'application/json' } }
        ),
        minDelay,
      ])
      setScanData(response.data)
      setScanState('success')
    } catch {
      await minDelay
      setScanState('error')
    }
  }

  // ── Shared layout shell ───────────────────────────────────────────────────
  return (
    <main className="min-h-screen w-full">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <Navbar />

        {scanState === 'idle' && (
          <IdleScreen
            onRunScan={runScan}
            password={password}
            setPassword={setPassword}
          />
        )}

        {scanState === 'scanning' && <ScanningScreen />}

        {scanState === 'success' && (
          <ResultsDashboard
            data={scanData}
            onRescan={() => setScanState('idle')}
          />
        )}

        {scanState === 'error' && (
          <ErrorScreen onRetry={() => setScanState('idle')} />
        )}

      </div>
    </main>
  )
}

