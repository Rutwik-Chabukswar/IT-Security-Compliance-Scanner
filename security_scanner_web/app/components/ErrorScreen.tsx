'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ShieldX, AlertTriangle, RefreshCw, Terminal } from 'lucide-react'

// ─── Props ────────────────────────────────────────────────────────────────────

interface ErrorScreenProps {
    message?: string
    onRetry: () => void
}

// ─────────────────────────────────────────────────────────────────────────────

export default function ErrorScreen({
    message = 'Unable to complete system audit. Please try again.',
    onRetry,
}: ErrorScreenProps) {
    // Refs for GSAP targets
    const wrapperRef = useRef<HTMLDivElement>(null)
    const iconRef = useRef<HTMLDivElement>(null)
    const headingRef = useRef<HTMLHeadingElement>(null)
    const subtitleRef = useRef<HTMLParagraphElement>(null)
    const detailRef = useRef<HTMLDivElement>(null)
    const troubleRef = useRef<HTMLDivElement>(null)
    const btnRef = useRef<HTMLButtonElement>(null)

    const isConnectionError =
        message.toLowerCase().includes('connect') ||
        message.toLowerCase().includes('network') ||
        message.toLowerCase().includes('econnrefused')

    // ── GSAP entrance ──────────────────────────────────────────────────────────
    useEffect(() => {
        if (!wrapperRef.current) return

        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

        // Outer wrapper fades in
        tl.fromTo(wrapperRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.35 }
        )

        // Icon — drops in with a slight bounce
        tl.fromTo(iconRef.current,
            { opacity: 0, y: -28, scale: 0.75 },
            { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: 'back.out(1.6)' },
            '-=0.1'
        )

        // Heading
        tl.fromTo(headingRef.current,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.4 },
            '-=0.25'
        )

        // Subtitle
        tl.fromTo(subtitleRef.current,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.35 },
            '-=0.2'
        )

        // Error detail box
        tl.fromTo(detailRef.current,
            { opacity: 0, y: 16, scale: 0.98 },
            { opacity: 1, y: 0, scale: 1, duration: 0.4 },
            '-=0.15'
        )

        // Troubleshooting hint (only when visible)
        if (troubleRef.current && isConnectionError) {
            tl.fromTo(troubleRef.current,
                { opacity: 0, y: 12 },
                { opacity: 1, y: 0, duration: 0.35 },
                '-=0.1'
            )
        }

        // Retry button
        tl.fromTo(btnRef.current,
            { opacity: 0, y: 10, scale: 0.96 },
            { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(1.4)' },
            '-=0.1'
        )

        // Button hover GSAP scale
        const btn = btnRef.current
        if (btn) {
            const onEnter = () => gsap.to(btn, { scale: 1.05, duration: 0.2, ease: 'power2.out' })
            const onLeave = () => gsap.to(btn, { scale: 1.00, duration: 0.2, ease: 'power2.out' })
            const onDown = () => gsap.to(btn, { scale: 0.97, duration: 0.12, ease: 'power2.in' })
            const onUp = () => gsap.to(btn, { scale: 1.05, duration: 0.12, ease: 'power2.out' })
            btn.addEventListener('mouseenter', onEnter)
            btn.addEventListener('mouseleave', onLeave)
            btn.addEventListener('mousedown', onDown)
            btn.addEventListener('mouseup', onUp)
            return () => {
                btn.removeEventListener('mouseenter', onEnter)
                btn.removeEventListener('mouseleave', onLeave)
                btn.removeEventListener('mousedown', onDown)
                btn.removeEventListener('mouseup', onUp)
            }
        }
    }, [isConnectionError])

    return (
        <div
            ref={wrapperRef}
            className="min-h-[75vh] flex flex-col items-center justify-center text-center px-4"
            style={{ opacity: 0 }}
        >

            {/* ── Ambient red glow behind icon ─────────────────────────────────── */}
            <div
                className="absolute pointer-events-none"
                style={{
                    width: 320,
                    height: 320,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(239,68,68,0.10) 0%, transparent 70%)',
                    filter: 'blur(40px)',
                    zIndex: 0,
                }}
            />

            {/* ── Shield icon ──────────────────────────────────────────────────── */}
            <div
                ref={iconRef}
                className="relative z-10 w-24 h-24 rounded-3xl flex items-center justify-center mb-8"
                style={{
                    background: 'rgba(239,68,68,0.10)',
                    border: '1.5px solid rgba(239,68,68,0.32)',
                    boxShadow: '0 0 64px rgba(239,68,68,0.18), 0 0 120px rgba(239,68,68,0.07)',
                }}
            >
                <ShieldX size={42} style={{ color: 'var(--red)' }} />
            </div>

            {/* ── Heading ──────────────────────────────────────────────────────── */}
            <h2
                ref={headingRef}
                className="relative z-10 text-3xl font-black mb-3 tracking-tight"
                style={{
                    color: 'var(--text-1)',
                    opacity: 0,
                }}
            >
                Scan{' '}
                <span style={{ color: 'var(--red)', textShadow: '0 0 32px rgba(239,68,68,0.45)' }}>
                    Failed
                </span>
            </h2>

            {/* ── Subtitle ─────────────────────────────────────────────────────── */}
            <p
                ref={subtitleRef}
                className="relative z-10 text-sm mb-8 max-w-xs leading-relaxed"
                style={{ color: 'var(--text-2)', opacity: 0 }}
            >
                Unable to complete system audit. Please try again.
            </p>

            {/* ── Error detail box ─────────────────────────────────────────────── */}
            <div
                ref={detailRef}
                className="relative z-10 w-full max-w-md px-5 py-4 rounded-2xl mb-5 text-left"
                style={{
                    background: 'rgba(239,68,68,0.07)',
                    border: '1px solid rgba(239,68,68,0.24)',
                    boxShadow: '0 0 24px rgba(239,68,68,0.06)',
                    opacity: 0,
                }}
            >
                <div className="flex items-center gap-2 mb-2.5">
                    <AlertTriangle size={13} style={{ color: 'var(--red)' }} />
                    <span
                        className="text-xs font-bold uppercase tracking-widest"
                        style={{ color: 'var(--red)' }}
                    >
                        Error Details
                    </span>
                </div>
                <p
                    className="text-sm font-mono leading-relaxed break-words"
                    style={{ color: '#fca5a5' }}
                >
                    {message}
                </p>
            </div>

            {/* ── Connection troubleshooting hint ──────────────────────────────── */}
            {isConnectionError && (
                <div
                    ref={troubleRef}
                    className="relative z-10 w-full max-w-md px-5 py-4 rounded-2xl mb-8 text-left"
                    style={{
                        background: 'rgba(0,212,255,0.05)',
                        border: '1px solid rgba(0,212,255,0.15)',
                        opacity: 0,
                    }}
                >
                    <div className="flex items-center gap-2 mb-3">
                        <Terminal size={13} style={{ color: 'var(--cyan)' }} />
                        <span
                            className="text-xs font-bold uppercase tracking-widest"
                            style={{ color: 'var(--cyan)' }}
                        >
                            Troubleshooting
                        </span>
                    </div>
                    <ol className="space-y-2 text-sm" style={{ color: 'var(--text-2)' }}>
                        <li className="flex gap-2">
                            <span style={{ color: 'var(--cyan)', fontFamily: 'monospace', flexShrink: 0 }}>1.</span>
                            Navigate to the{' '}
                            <code className="font-mono" style={{ color: 'var(--text-1)' }}>security_scanner/</code>{' '}
                            folder
                        </li>
                        <li className="flex gap-2">
                            <span style={{ color: 'var(--cyan)', fontFamily: 'monospace', flexShrink: 0 }}>2.</span>
                            Run:{' '}
                            <code className="font-mono" style={{ color: 'var(--text-1)' }}>python api_server.py</code>
                        </li>
                        <li className="flex gap-2">
                            <span style={{ color: 'var(--cyan)', fontFamily: 'monospace', flexShrink: 0 }}>3.</span>
                            Confirm the API is live at{' '}
                            <code className="font-mono" style={{ color: 'var(--text-1)' }}>
                                http://127.0.0.1:5001
                            </code>
                        </li>
                    </ol>
                </div>
            )}

            {/* ── Retry button ─────────────────────────────────────────────────── */}
            <button
                id="error-retry-btn"
                ref={btnRef}
                onClick={onRetry}
                className="relative z-10 flex items-center gap-2.5 px-7 py-3.5 rounded-2xl font-bold text-sm tracking-wide"
                style={{
                    background: 'linear-gradient(135deg, rgba(239,68,68,0.20) 0%, rgba(239,68,68,0.10) 100%)',
                    border: '1.5px solid rgba(239,68,68,0.45)',
                    color: '#fca5a5',
                    boxShadow: '0 0 32px rgba(239,68,68,0.14), inset 0 1px 0 rgba(255,255,255,0.06)',
                    letterSpacing: '0.04em',
                    opacity: 0,
                }}
            >
                <RefreshCw size={15} />
                Try Again
            </button>

        </div>
    )
}
