'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { Eye, EyeOff, Zap, ShieldCheck } from 'lucide-react'

interface IdleScreenProps {
    password: string
    setPassword: (v: string) => void
    onRunScan: () => void
}

export default function IdleScreen({ password, setPassword, onRunScan }: IdleScreenProps) {
    const [showPass, setShowPass] = useState(false)

    const headingRef = useRef<HTMLHeadingElement>(null)
    const subtitleRef = useRef<HTMLParagraphElement>(null)
    const cardRef = useRef<HTMLDivElement>(null)
    const buttonRef = useRef<HTMLButtonElement>(null)

    // GSAP fade-in on mount
    useEffect(() => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

        tl.fromTo(headingRef.current,
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 0.8 }
        )
            .fromTo(subtitleRef.current,
                { opacity: 0, y: 24 },
                { opacity: 1, y: 0, duration: 0.6 },
                '-=0.4'
            )
            .fromTo(cardRef.current,
                { opacity: 0, y: 32, scale: 0.98 },
                { opacity: 1, y: 0, scale: 1, duration: 0.6 },
                '-=0.3'
            )
            .fromTo(buttonRef.current,
                { opacity: 0, scale: 0.95 },
                { opacity: 1, scale: 1, duration: 0.5 },
                '-=0.2'
            )
    }, [])

    return (
        <section className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4">

            {/* Badge */}
            <div
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-8"
                style={{
                    background: 'rgba(0,212,255,0.08)',
                    border: '1px solid rgba(0,212,255,0.22)',
                    color: 'var(--cyan)',
                    letterSpacing: '0.07em',
                }}
            >
                <ShieldCheck size={12} />
                AUTOMATED SECURITY AUDIT
            </div>

            {/* Main heading */}
            <h1
                ref={headingRef}
                className="text-4xl sm:text-5xl font-bold leading-tight mb-5 max-w-2xl"
                style={{ opacity: 0 }}
            >
                <span style={{ color: 'var(--text-1)' }}>IT Security &amp; </span>
                <br className="hidden sm:block" />
                <span style={{
                    background: 'linear-gradient(90deg, #00d4ff 0%, #00ffe7 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                }}>
                    Compliance Scanner
                </span>
            </h1>

            {/* Description */}
            <p
                ref={subtitleRef}
                className="text-base max-w-md mb-10"
                style={{ opacity: 0, color: 'var(--text-2)', lineHeight: 1.7 }}
            >
                Run an automated security audit of your system configuration.
                Detect open ports, monitor processes, and evaluate password strength — all locally.
            </p>

            {/* Input card */}
            <div
                ref={cardRef}
                className="glass-card border-cyan w-full max-w-md p-7"
                style={{ opacity: 0 }}
            >
                {/* Field label */}
                <label
                    htmlFor="idle-password-input"
                    className="block text-left text-xs font-semibold mb-2"
                    style={{ color: 'var(--text-2)', letterSpacing: '0.08em' }}
                >
                    PASSWORD TO EVALUATE
                </label>

                {/* Password input */}
                <div className="relative mb-2">
                    <input
                        id="idle-password-input"
                        type={showPass ? 'text' : 'password'}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && onRunScan()}
                        placeholder="e.g. MyP@ssw0rd123!"
                        className="cyber-input !pr-12"
                    />
                    <button
                        type="button"
                        onClick={() => setShowPass(s => !s)}
                        className="absolute right-4 top-1/2 -translate-y-1/2"
                        style={{ color: 'var(--text-2)' }}
                        aria-label="Toggle password visibility"
                    >
                        {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                </div>

                {/* Helper text */}
                <p className="text-left text-xs mb-6" style={{ color: 'var(--text-3)' }}>
                    🔒 Password is evaluated locally and never stored.
                </p>

                {/* CTA button */}
                <button
                    id="idle-run-scan-btn"
                    ref={buttonRef}
                    onClick={onRunScan}
                    className="btn-scan w-full flex items-center justify-center gap-2.5"
                    style={{ opacity: 0 }}
                >
                    <Zap size={16} />
                    Run Security Scan
                </button>
            </div>

        </section>
    )
}
