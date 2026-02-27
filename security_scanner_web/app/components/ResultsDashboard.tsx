'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import {
    ShieldCheck, ShieldAlert, ShieldX,
    Server, Network, Lock, Activity,
    Cpu, HardDrive, User, MonitorDot,
    CheckCircle, XCircle, WifiOff, ChevronRight,
    FileText, RefreshCw, Wifi, FileDown, ChevronDown,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ScanResult {
    system_info: {
        os_name: string
        os_version: string
        hostname: string
        cpu_cores: number
        total_ram_gb: number
        logged_in_user: string
    }
    open_ports: number[]
    port_services: Record<string, string>
    processes: Array<{ pid: number; name: string; cpu_percent: number }>
    password_strength: 'Weak' | 'Medium' | 'Strong'
    risk_level: 'Low' | 'Medium' | 'High'
}

// ─── Config ───────────────────────────────────────────────────────────────────

const RISK_CONFIG = {
    Low: { color: '#22c55e', bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.28)', glow: 'rgba(34,197,94,0.22)', Icon: ShieldCheck, label: 'LOW', verdict: 'LOW RISK', explanation: 'No major security risks detected.' },
    Medium: { color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.28)', glow: 'rgba(245,158,11,0.20)', Icon: ShieldAlert, label: 'MEDIUM', verdict: 'MEDIUM RISK', explanation: 'Some improvements recommended.' },
    High: { color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.28)', glow: 'rgba(239,68,68,0.22)', Icon: ShieldX, label: 'HIGH', verdict: 'HIGH RISK', explanation: 'Immediate security action required.' },
}

const STRENGTH_CONFIG = {
    Weak: { color: '#ef4444', percent: 33, label: 'Weak' },
    Medium: { color: '#f59e0b', percent: 66, label: 'Medium' },
    Strong: { color: '#22c55e', percent: 100, label: 'Strong' },
}

const RECOMMENDATIONS = [
    'Disable Telnet — transmits data in plaintext',
    'Close all unused network ports',
    'Enforce strong password policies across all accounts',
    'Enable and configure the system firewall',
]

// ─── Props ────────────────────────────────────────────────────────────────────

interface ResultsDashboardProps {
    data: object | null
    onRescan: () => void
}

// ─── CollapsibleSection ───────────────────────────────────────────────────────

interface CollapsibleSectionProps {
    icon: React.ReactNode
    title: string
    badge?: React.ReactNode
    defaultOpen?: boolean
    children: React.ReactNode
}

function CollapsibleSection({ icon, title, badge, defaultOpen = false, children }: CollapsibleSectionProps) {
    const [open, setOpen] = useState(defaultOpen)

    return (
        <div className="glass-card overflow-hidden">
            {/* Header — always visible, click to toggle */}
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                className="w-full flex items-center justify-between px-6 py-4 text-left"
                style={{ cursor: 'pointer' }}
            >
                <div className="flex items-center gap-2.5">
                    {icon}
                    <span className="label" style={{ fontSize: '0.72rem' }}>{title}</span>
                    {badge && <span>{badge}</span>}
                </div>
                <ChevronDown
                    size={15}
                    style={{
                        color: 'var(--text-2)',
                        transition: 'transform 0.3s ease',
                        transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                    }}
                />
            </button>

            {/* Collapsible body */}
            <div
                style={{
                    maxHeight: open ? '2000px' : '0px',
                    overflow: 'hidden',
                    transition: 'max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
            >
                <div className="px-6 pb-6">{children}</div>
            </div>
        </div>
    )
}

// ─────────────────────────────────────────────────────────────────────────────

export default function ResultsDashboard({ data, onRescan }: ResultsDashboardProps) {
    const result = data as ScanResult
    const risk = RISK_CONFIG[result.risk_level]
    const strength = STRENGTH_CONFIG[result.password_strength]
    const RiskIcon = risk.Icon

    // ── Refs ──────────────────────────────────────────────────────────────────
    const summaryRef = useRef<HTMLDivElement>(null)
    const downloadRef = useRef<HTMLButtonElement>(null)
    const detailRef = useRef<HTMLDivElement>(null)

    // ── GSAP entrance ─────────────────────────────────────────────────────────
    useEffect(() => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

        if (summaryRef.current) {
            tl.fromTo(
                Array.from(summaryRef.current.children),
                { opacity: 0, y: 32, scale: 0.97 },
                { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.10 }
            )
        }
        if (detailRef.current) {
            tl.fromTo(
                Array.from(detailRef.current.children),
                { opacity: 0, y: 28 },
                { opacity: 1, y: 0, duration: 0.45, stagger: 0.08 },
                '-=0.2'
            )
        }

        // Download button GSAP hover
        const btn = downloadRef.current
        if (btn) {
            const onEnter = () => gsap.to(btn, { scale: 1.04, duration: 0.22, ease: 'power2.out' })
            const onLeave = () => gsap.to(btn, { scale: 1.00, duration: 0.22, ease: 'power2.out' })
            const onDown = () => gsap.to(btn, { scale: 0.97, duration: 0.12, ease: 'power2.in' })
            const onUp = () => gsap.to(btn, { scale: 1.04, duration: 0.12, ease: 'power2.out' })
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
    }, [])

    // Password checks derived from API strength
    const checks = [
        { rule: 'At least 8 characters', met: result.password_strength !== 'Weak' },
        { rule: 'Contains uppercase letter', met: result.password_strength === 'Strong' },
        { rule: 'Contains a number', met: result.password_strength !== 'Weak' },
        { rule: 'Contains special character', met: result.password_strength === 'Strong' },
    ]

    return (
        <div className="space-y-8">

            {/* ── Toolbar ─────────────────────────────────────────────────────── */}
            <div className="flex items-center justify-between">
                <div>
                    <p className="label mb-0.5">Scan Complete</p>
                    <p className="text-xs font-mono" style={{ color: 'var(--text-2)' }}>
                        {new Date().toLocaleString()}
                    </p>
                </div>
                <button
                    id="rescan-btn"
                    onClick={onRescan}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                    style={{
                        background: 'rgba(0,212,255,0.07)',
                        border: '1px solid rgba(0,212,255,0.20)',
                        color: 'var(--cyan)',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(0,212,255,0.14)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'rgba(0,212,255,0.07)')}
                >
                    <RefreshCw size={13} />
                    Run New Scan
                </button>
            </div>

            {/* ══════════════════════════════════════════════════════════════════
          SUMMARY CARDS
      ══════════════════════════════════════════════════════════════════ */}
            <div
                ref={summaryRef}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >

                {/* ① Risk Level — Verdict Panel ─────────────────────────────────── */}
                <div
                    className="sm:col-span-2 lg:col-span-2 glass-card relative overflow-hidden"
                    style={{
                        background: risk.bg,
                        borderColor: risk.border,
                        boxShadow: `0 0 72px ${risk.glow}, 0 0 140px ${risk.color}0a`,
                        padding: '2rem',
                    }}
                >
                    {/* Background glow blob */}
                    <div
                        className="absolute -top-10 -right-10 w-48 h-48 rounded-full pointer-events-none"
                        style={{
                            background: `radial-gradient(circle, ${risk.color}22 0%, transparent 70%)`,
                            filter: 'blur(24px)',
                        }}
                    />

                    <div className="relative flex items-start gap-6">
                        <div
                            className="w-20 h-20 rounded-3xl flex items-center justify-center shrink-0"
                            style={{
                                background: `${risk.color}18`,
                                border: `1.5px solid ${risk.color}50`,
                                boxShadow: `0 0 32px ${risk.color}30`,
                            }}
                        >
                            <RiskIcon size={40} style={{ color: risk.color }} />
                        </div>

                        <div className="flex flex-col justify-center">
                            <p className="label mb-2" style={{ letterSpacing: '0.1em' }}>SECURITY VERDICT</p>
                            <p
                                className="font-black leading-none tracking-tight mb-2"
                                style={{ fontSize: '3rem', color: risk.color, textShadow: `0 0 40px ${risk.color}60`, lineHeight: 1 }}
                            >
                                {risk.label}
                            </p>
                            <p className="text-sm font-semibold mb-1" style={{ color: risk.color, opacity: 0.85 }}>
                                {risk.verdict}
                            </p>
                            <p className="text-sm" style={{ color: 'var(--text-2)' }}>{risk.explanation}</p>
                        </div>
                    </div>
                </div>

                {/* ② Open Ports ─────────────────────────────────────────────────── */}
                <div className="glass-card p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                        <span className="label" style={{ fontSize: '0.7rem' }}>Open Ports</span>
                        <div
                            className="w-8 h-8 rounded-xl flex items-center justify-center"
                            style={{ background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.18)' }}
                        >
                            <Wifi size={14} style={{ color: 'var(--cyan)' }} />
                        </div>
                    </div>
                    <div>
                        <p className="text-3xl font-bold"
                            style={{ color: result.open_ports.length > 0 ? 'var(--red)' : 'var(--green)' }}>
                            {result.open_ports.length}
                        </p>
                        <p className="text-xs mt-1" style={{ color: 'var(--text-2)' }}>
                            {result.open_ports.length === 0 ? 'None detected' : 'Port(s) exposed'}
                        </p>
                    </div>
                </div>

                {/* ③ Password Strength ──────────────────────────────────────────── */}
                <div className="glass-card p-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                        <span className="label" style={{ fontSize: '0.7rem' }}>Password</span>
                        <div
                            className="w-8 h-8 rounded-xl flex items-center justify-center"
                            style={{ background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.18)' }}
                        >
                            <Lock size={14} style={{ color: 'var(--cyan)' }} />
                        </div>
                    </div>
                    <div>
                        <p className="text-3xl font-bold" style={{ color: strength.color }}>{strength.label}</p>
                        <div className="strength-bar mt-2" style={{ height: 4 }}>
                            <div className="strength-fill" style={{ width: `${strength.percent}%`, background: strength.color }} />
                        </div>
                    </div>
                </div>

                {/* ④ Processes ─────────────────────────────────────────────────── */}
                <div className="glass-card p-5 flex flex-col justify-between sm:col-span-2 lg:col-span-1">
                    <div className="flex items-center justify-between mb-3">
                        <span className="label" style={{ fontSize: '0.7rem' }}>Processes Analyzed</span>
                        <div
                            className="w-8 h-8 rounded-xl flex items-center justify-center"
                            style={{ background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.18)' }}
                        >
                            <Activity size={14} style={{ color: 'var(--cyan)' }} />
                        </div>
                    </div>
                    <div>
                        <p className="text-3xl font-bold" style={{ color: 'var(--cyan)' }}>{result.processes.length}</p>
                        <p className="text-xs mt-1" style={{ color: 'var(--text-2)' }}>Running processes found</p>
                    </div>
                </div>

            </div>

            {/* ── Download PDF Button ───────────────────────────────────────── */}
            <div className="flex justify-center">
                <button
                    id="download-report-btn"
                    ref={downloadRef}
                    onClick={() => { window.open('http://localhost:5001/api/download-report', '_blank') }}
                    className="flex items-center gap-3 px-8 py-3.5 rounded-2xl font-bold text-sm tracking-wide"
                    style={{
                        background: 'linear-gradient(135deg, rgba(0,212,255,0.18) 0%, rgba(0,180,220,0.10) 100%)',
                        border: '1.5px solid rgba(0,212,255,0.45)',
                        color: 'var(--cyan)',
                        boxShadow: '0 0 32px rgba(0,212,255,0.14), inset 0 1px 0 rgba(255,255,255,0.06)',
                        letterSpacing: '0.04em',
                    }}
                >
                    <FileDown size={18} />
                    Download Security Report (PDF)
                </button>
            </div>

            {/* ── Section divider ───────────────────────────────────────────── */}
            <div className="section-divider" />

            {/* ══════════════════════════════════════════════════════════════════
          DETAIL SECTIONS — collapsible
      ══════════════════════════════════════════════════════════════════ */}
            <div ref={detailRef} className="space-y-4">

                {/* ① System Information — collapsed by default ─────────────────── */}
                <CollapsibleSection
                    icon={<Server size={14} style={{ color: 'var(--cyan)' }} />}
                    title="SYSTEM INFORMATION"
                    defaultOpen={false}
                >
                    <div className="space-y-0">
                        {[
                            { Icon: MonitorDot, label: 'Operating System', value: result.system_info.os_name },
                            { Icon: HardDrive, label: 'Hostname', value: result.system_info.hostname },
                            { Icon: Cpu, label: 'CPU Cores', value: `${result.system_info.cpu_cores} cores` },
                            { Icon: Activity, label: 'Total RAM', value: `${result.system_info.total_ram_gb} GB` },
                            { Icon: User, label: 'Logged-in User', value: result.system_info.logged_in_user },
                        ].map(({ Icon, label, value }) => (
                            <div
                                key={label}
                                className="flex items-center justify-between py-2.5 border-b"
                                style={{ borderColor: 'rgba(255,255,255,0.04)' }}
                            >
                                <div className="flex items-center gap-2.5">
                                    <Icon size={12} style={{ color: 'var(--text-2)' }} />
                                    <span className="text-sm" style={{ color: 'var(--text-2)' }}>{label}</span>
                                </div>
                                <span className="text-sm font-medium font-mono" style={{ color: 'var(--text-1)' }}>
                                    {value}
                                </span>
                            </div>
                        ))}
                        <div className="pt-3">
                            <p className="text-xs mb-1" style={{ color: 'var(--text-2)' }}>OS Version</p>
                            <p className="text-xs font-mono leading-relaxed" style={{ color: 'var(--text-3)', wordBreak: 'break-all' }}>
                                {result.system_info.os_version}
                            </p>
                        </div>
                    </div>
                </CollapsibleSection>

                {/* ② Open Ports — collapsed by default ─────────────────────────── */}
                <CollapsibleSection
                    icon={<Network size={14} style={{ color: 'var(--cyan)' }} />}
                    title="OPEN PORT DETAILS"
                    badge={
                        <span
                            className="text-xs font-mono px-2 py-0.5 rounded-md"
                            style={{ background: 'rgba(0,212,255,0.07)', color: 'var(--cyan)', border: '1px solid rgba(0,212,255,0.15)' }}
                        >
                            {result.open_ports.length} / 6
                        </span>
                    }
                    defaultOpen={false}
                >
                    {result.open_ports.length === 0 ? (
                        <div className="flex items-center gap-3 py-2">
                            <CheckCircle size={16} style={{ color: 'var(--green)' }} />
                            <span className="text-sm" style={{ color: 'var(--green)' }}>No open ports detected — all clear</span>
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-2 pt-1">
                            {result.open_ports.map((port: number) => (
                                <div key={port} className="port-badge">
                                    <WifiOff size={11} />
                                    <span>:{port}</span>
                                    <span style={{ color: 'var(--text-2)', fontSize: '0.72rem' }}>
                                        {result.port_services[String(port)] ?? '—'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </CollapsibleSection>

                {/* ③ Running Processes — collapsed by default ───────────────────── */}
                <CollapsibleSection
                    icon={<Activity size={14} style={{ color: 'var(--cyan)' }} />}
                    title="RUNNING PROCESSES"
                    badge={
                        <span
                            className="text-xs font-mono px-2 py-0.5 rounded-md"
                            style={{ background: 'rgba(0,212,255,0.07)', color: 'var(--cyan)', border: '1px solid rgba(0,212,255,0.15)' }}
                        >
                            Top {result.processes.length}
                        </span>
                    }
                    defaultOpen={false}
                >
                    <div
                        className="process-row mb-1"
                        style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}
                    >
                        <span className="label" style={{ fontSize: '0.62rem' }}>PID</span>
                        <span className="label" style={{ fontSize: '0.62rem' }}>Process Name</span>
                        <span className="label text-right" style={{ fontSize: '0.62rem' }}>CPU %</span>
                    </div>
                    <div className="space-y-0.5 max-h-72 overflow-y-auto pr-1">
                        {result.processes.map((proc: { pid: number; name: string; cpu_percent: number }, i: number) => (
                            <div key={`${proc.pid}-${i}`} className="process-row">
                                <span className="font-mono text-xs" style={{ color: 'var(--cyan)' }}>{proc.pid}</span>
                                <span className="text-sm truncate" style={{ color: 'var(--text-1)' }}>{proc.name}</span>
                                <span
                                    className="text-right font-mono text-xs"
                                    style={{ color: proc.cpu_percent > 5 ? 'var(--amber)' : 'var(--text-2)' }}
                                >
                                    {proc.cpu_percent.toFixed(1)}%
                                </span>
                            </div>
                        ))}
                    </div>
                </CollapsibleSection>

                {/* ④ Recommendations — open by default ─────────────────────────── */}
                <CollapsibleSection
                    icon={<FileText size={14} style={{ color: 'var(--cyan)' }} />}
                    title="SECURITY RECOMMENDATIONS"
                    defaultOpen={true}
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {RECOMMENDATIONS.map((rec, i) => (
                            <div
                                key={i}
                                className="flex items-start gap-3 px-4 py-3 rounded-xl"
                                style={{ background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.08)' }}
                            >
                                <ChevronRight size={13} className="shrink-0 mt-0.5" style={{ color: 'var(--cyan)' }} />
                                <span className="text-sm" style={{ color: 'var(--text-2)' }}>{rec}</span>
                            </div>
                        ))}
                    </div>
                </CollapsibleSection>

            </div>
        </div>
    )
}
