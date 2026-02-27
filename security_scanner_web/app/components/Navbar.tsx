'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import { Activity, ShieldCheck } from 'lucide-react'

export default function Navbar() {
    const [isOnline, setIsOnline] = useState<boolean | null>(null)

    useEffect(() => {
        const checkHealth = async () => {
            try {
                await axios.get('http://localhost:5001/api/health', { timeout: 2000 })
                setIsOnline(true)
            } catch (error) {
                setIsOnline(false)
            }
        }

        // Check immediately
        checkHealth()

        // Periodically check every 10 seconds
        const interval = setInterval(checkHealth, 10000)
        return () => clearInterval(interval)
    }, [])

    return (
        <nav className="flex items-center justify-between py-4 mb-8">
            {/* Brand */}
            <div className="flex items-center gap-2.5">
                <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: 'rgba(0, 212, 255, 0.12)', border: '1px solid var(--border)' }}
                >
                    <ShieldCheck style={{ color: 'var(--cyan)' }} size={24} />
                </div>
                <div>
                    <h1 className="text-lg font-bold tracking-tight" style={{ color: 'var(--text-1)' }}>
                        IT Security <span style={{ color: 'var(--cyan)' }}>Scanner</span>
                    </h1>
                    <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>
                        Edge-Optimized Audit v1.1
                    </p>
                </div>
            </div>

            {/* Status Indicator */}
            <div
                className="flex items-center gap-4 px-4 py-2 rounded-2xl"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}
            >
                <div className="flex items-center gap-2">
                    {isOnline === null ? (
                        <div
                            className="w-2 h-2 rounded-full animate-pulse"
                            style={{ background: 'var(--text-3)' }}
                        />
                    ) : isOnline ? (
                        <div
                            className="w-2 h-2 rounded-full"
                            style={{ background: 'var(--green)', boxShadow: '0 0 8px var(--green)' }}
                        />
                    ) : (
                        <div
                            className="w-2 h-2 rounded-full"
                            style={{ background: 'var(--red)', boxShadow: '0 0 8px var(--red)' }}
                        />
                    )}
                    <span
                        className="text-xs font-semibold uppercase tracking-wider"
                        style={{ color: 'var(--text-2)' }}
                    >
                        {isOnline === null ? 'Pinging...' : isOnline ? 'API Online' : 'API Offline'}
                    </span>
                </div>

                <div className="w-px h-4" style={{ background: 'var(--border)' }} />

                <div className="flex items-center gap-2">
                    <Activity size={14} style={{ color: 'var(--cyan)' }} />
                    <span
                        className="text-[10px] font-mono uppercase"
                        style={{ color: 'var(--text-3)' }}
                    >
                        Live Monitor
                    </span>
                </div>
            </div>
        </nav>
    )
}
