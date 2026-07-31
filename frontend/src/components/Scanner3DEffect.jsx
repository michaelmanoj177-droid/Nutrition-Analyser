import React from 'react'
import { motion } from 'framer-motion'

export default function Scanner3DEffect({ isScanning = true, label = 'SCANNING FOOD MACROS' }) {
  return (
    <div className="relative w-full h-full min-h-[280px] rounded-2xl overflow-hidden glass-panel border border-emerald-500/30 flex items-center justify-center p-4">
      {/* 3D Holographic Grid Background */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, #10b981 1px, transparent 1px), linear-gradient(to bottom, #10b981 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          transform: 'perspective(500px) rotateX(25deg)',
        }}
      />

      {/* Target Framing Brackets */}
      <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-emerald-400 rounded-tl shadow-[0_0_10px_#10b981]" />
      <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-emerald-400 rounded-tr shadow-[0_0_10px_#10b981]" />
      <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-emerald-400 rounded-bl shadow-[0_0_10px_#10b981]" />
      <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-emerald-400 rounded-br shadow-[0_0_10px_#10b981]" />

      {/* Animated 3D Scanning Beam */}
      {isScanning && (
        <motion.div
          animate={{ top: ['5%', '92%', '5%'] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-3 right-3 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_15px_#10b981] z-20"
        >
          <div className="w-full h-12 bg-gradient-to-b from-emerald-500/20 to-transparent -mt-12" />
        </motion.div>
      )}

      {/* Central Targeting HUD Reticle */}
      <div className="relative z-10 flex flex-col items-center gap-3 text-center">
        <div className="relative w-20 h-20 rounded-full border border-emerald-500/40 flex items-center justify-center animate-spin-slow">
          <div className="w-14 h-14 rounded-full border border-dashed border-emerald-400/70" />
          <div className="absolute w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 text-xs font-semibold uppercase tracking-widest shadow-lg">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          {label}
        </div>
      </div>
    </div>
  )
}
