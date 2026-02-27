'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { CheckCircle, Loader } from 'lucide-react'

// ─── Step Definitions ─────────────────────────────────────────────────────────

const STEPS = [
    { label: 'Collecting system information', hint: 'OS · hostname · CPU · RAM' },
    { label: 'Scanning open ports', hint: 'TCP scan · 6 common ports' },
    { label: 'Analyzing running processes', hint: 'Top 15 by PID' },
    { label: 'Evaluating password strength', hint: 'Length · complexity · entropy' },
    { label: 'Calculating risk score', hint: 'Aggregating findings...' },
]

// Each step starts at this delay from GSAP tl start (seconds)
const STEP_DELAY = 0.38   // gap between steps appearing
const STEP_DURATION = 0.35   // time for each step to fade in
const CHECK_DELAY = 0.22   // delay after step appears before it "completes"

// ─── Component ────────────────────────────────────────────────────────────────

export default function ScanningScreen() {
    const wrapperRef = useRef<HTMLDivElement>(null)
    const titleRef = useRef<HTMLHeadingElement>(null)
    const barFillRef = useRef<HTMLDivElement>(null)
    const stepsRef = useRef<(HTMLDivElement | null)[]>([])
    const iconsRef = useRef<(HTMLDivElement | null)[]>([])
    const checksRef = useRef<(HTMLDivElement | null)[]>([])

    useEffect(() => {
        if (!wrapperRef.current) return

        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

        // 1. Wrapper fade-in
        tl.fromTo(wrapperRef.current,
            { opacity: 0 },
            { opacity: 1, duration: 0.4 }
        )

        // 2. Title
        tl.fromTo(titleRef.current,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.5 },
            '-=0.1'
        )

        // 3. Progress bar fill over 2s (matches minimum scan time in page.tsx)
        tl.fromTo(barFillRef.current,
            { width: '0%' },
            { width: '100%', duration: 1.95, ease: 'power1.inOut' },
            '+=0.05'
        )

        // 4. Steps — staggered reveal + icon swap (spinner → check)
        STEPS.forEach((_, i) => {
            const delay = 0.06 + i * STEP_DELAY

            // Reveal the row
            tl.fromTo(stepsRef.current[i],
                { opacity: 0, x: -16 },
                { opacity: 1, x: 0, duration: STEP_DURATION },
                `<${delay}`  // anchored to tl start of bar fill + offset
            )

            // Hide spinner, show check after a short pause
            tl.to(iconsRef.current[i],
                { opacity: 0, scale: 0.6, duration: 0.18 },
                `>+${CHECK_DELAY}`
            )
            tl.fromTo(checksRef.current[i],
                { opacity: 0, scale: 0.6 },
                { opacity: 1, scale: 1, duration: 0.22, ease: 'back.out(1.7)' },
                '<'
            )
        })

        return () => { tl.kill() }
    }, [])

    return (
        <section className="min-h-[80vh] flex flex-col items-center justify-center px-4">

            {/* ── Pulsing radar rings ──────────────────────────────────────── */}
            <div className="relative flex items-center justify-center mb-10">
                {/* Outer pulse rings */}
                {[64, 48, 32].map((size, i) => (
                    <div
                        key={size}
                        className="absolute rounded-full"
                        style={{
                            width: size * 2,
                            height: size * 2,
                            border: '1px solid rgba(0,212,255,0.18)',
                            animation: `ping ${1.4 + i * 0.4}s ease-out infinite`,
                            animationDelay: `${i * 0.45}s`,
                            opacity: 0,
                        }}
                    />
                ))}

                {/* Core pulsing dot */}
                <div
                    className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{
                        background: 'radial-gradient(circle, rgba(0,212,255,0.22) 0%, rgba(0,212,255,0.06) 70%)',
                        border: '1.5px solid rgba(0,212,255,0.45)',
                        boxShadow: '0 0 40px rgba(0,212,255,0.25)',
                        animation: 'pulse-dot 1.4s ease-in-out infinite',
                    }}
                >
                    <div
                        className="w-5 h-5 rounded-full"
                        style={{ background: 'var(--cyan)', boxShadow: '0 0 16px var(--cyan)' }}
                    />
                </div>
            </div>

            {/* ── Heading ─────────────────────────────────────────────────── */}
            <div ref={wrapperRef} className="w-full max-w-sm text-center" style={{ opacity: 0 }}>
                <h2
                    ref={titleRef}
                    className="text-2xl font-bold mb-1"
                    style={{ opacity: 0, color: 'var(--text-1)' }}
                >
                    Scanning System<span style={{ color: 'var(--cyan)' }}>...</span>
                </h2>
                <p className="text-sm mb-6" style={{ color: 'var(--text-2)' }}>
                    Running automated security audit — please wait
                </p>

                {/* ── Progress bar ──────────────────────────────────────────── */}
                <div className="strength-bar mb-8" style={{ height: 5 }}>
                    <div
                        ref={barFillRef}
                        className="strength-fill"
                        style={{
                            width: '0%',
                            background: 'linear-gradient(90deg, #0099bb, #00d4ff, #00ffe7)',
                        }}
                    />
                </div>

                {/* ── Step list ─────────────────────────────────────────────── */}
                <div className="space-y-2 text-left">
                    {STEPS.map((step, i) => (
                        <div
                            key={step.label}
                            ref={el => { stepsRef.current[i] = el }}
                            className="flex items-center gap-3 px-4 py-3 rounded-xl"
                            style={{
                                opacity: 0,
                                background: 'rgba(0,212,255,0.04)',
                                border: '1px solid rgba(0,212,255,0.09)',
                            }}
                        >
                            {/* Icon container: spinner + checkmark layered */}
                            <div className="relative w-4 h-4 shrink-0">
                                {/* Spinner */}
                                <div
                                    ref={el => { iconsRef.current[i] = el }}
                                    className="absolute inset-0 flex items-center justify-center"
                                >
                                    <Loader
                                        size={14}
                                        style={{ color: 'var(--cyan)', animation: 'spin 0.9s linear infinite' }}
                                    />
                                </div>
                                {/* Check */}
                                <div
                                    ref={el => { checksRef.current[i] = el }}
                                    className="absolute inset-0 flex items-center justify-center"
                                    style={{ opacity: 0 }}
                                >
                                    <CheckCircle size={14} style={{ color: 'var(--green)' }} />
                                </div>
                            </div>

                            {/* Text */}
                            <div className="min-w-0">
                                <p className="text-sm font-medium truncate" style={{ color: 'var(--text-1)' }}>
                                    {step.label}
                                </p>
                                <p className="text-xs font-mono" style={{ color: 'var(--text-3)' }}>
                                    {step.hint}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </section>
    )
}
