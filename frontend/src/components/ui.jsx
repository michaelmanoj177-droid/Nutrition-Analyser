import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, AlertTriangle, X, Loader2, Sparkles } from 'lucide-react'

export function Card({ children, className = '', glow = false }) {
  return (
    <div
      className={`rounded-2xl glass-panel p-6 shadow-xl transition-all duration-300 ${
        glow ? 'border-emerald-500/30 shadow-[0_10px_30px_-10px_rgba(16,185,129,0.2)]' : ''
      } ${className}`}
    >
      {children}
    </div>
  )
}

export function Spinner({ label = 'Processing matrix data…' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-emerald-400">
      <div className="relative">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-400 drop-shadow-[0_0_10px_#10b981]" />
        <Sparkles className="w-4 h-4 text-amber-400 absolute -top-1 -right-1 animate-pulse" />
      </div>
      <span className="text-sm font-medium tracking-wide font-display text-emerald-200">{label}</span>
    </div>
  )
}

export function Toast({ message, kind = 'success', onClose }) {
  if (!message) return null

  const isError = kind === 'error'

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20 }}
        className={`fixed bottom-6 right-6 z-50 rounded-2xl px-5 py-4 shadow-2xl border backdrop-blur-xl text-sm font-medium flex items-center gap-3 ${
          isError
            ? 'bg-rose-950/80 text-rose-200 border-rose-500/40 shadow-rose-900/30'
            : 'bg-emerald-950/80 text-emerald-200 border-emerald-500/40 shadow-emerald-900/30'
        }`}
        role="status"
      >
        {isError ? (
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
        ) : (
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
        )}
        <span>{message}</span>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-2 opacity-60 hover:opacity-100 p-1 rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </motion.div>
    </AnimatePresence>
  )
}

export function Badge({ children, variant = 'emerald', className = '' }) {
  const styles =
    variant === 'amber'
      ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]'
      : variant === 'cyan'
      ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.2)]'
      : variant === 'rose'
      ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.2)]'
      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]'

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles} ${className}`}>
      {children}
    </span>
  )
}

export function Button3D({ children, onClick, type = 'button', variant = 'primary', className = '', disabled = false }) {
  const base =
    'relative inline-flex items-center justify-center gap-2 font-display font-semibold rounded-xl px-5 py-2.5 text-sm transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none'
  const style =
    variant === 'secondary'
      ? 'bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 shadow-md'
      : variant === 'amber'
      ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-bold shadow-[0_4px_20px_rgba(245,158,11,0.4)]'
      : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold shadow-[0_4px_20px_rgba(16,185,129,0.4)]'

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${style} ${className}`}>
      {children}
    </button>
  )
}
