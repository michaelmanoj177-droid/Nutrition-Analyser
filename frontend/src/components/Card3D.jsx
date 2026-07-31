import React, { useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

export default function Card3D({ children, className = '', glowColor = 'emerald' }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 20 })
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 20 })

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['10deg', '-10deg'])
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-10deg', '10deg'])

  const [isHovered, setIsHovered] = useState(false)

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const width = rect.width
    const height = rect.height

    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    const xPct = mouseX / width - 0.5
    const yPct = mouseY / height - 0.5

    x.set(xPct)
    y.set(yPct)
  }

  const handleMouseEnter = () => {
    setIsHovered(true)
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    x.set(0)
    y.set(0)
  }

  const glowStyles =
    glowColor === 'amber'
      ? 'border-amber-500/20 hover:border-amber-500/50 hover:shadow-[0_10px_35px_-10px_rgba(245,158,11,0.3)]'
      : glowColor === 'cyan'
      ? 'border-cyan-500/20 hover:border-cyan-500/50 hover:shadow-[0_10px_35px_-10px_rgba(6,182,212,0.3)]'
      : glowColor === 'purple'
      ? 'border-purple-500/20 hover:border-purple-500/50 hover:shadow-[0_10px_35px_-10px_rgba(139,92,246,0.3)]'
      : 'border-emerald-500/20 hover:border-emerald-500/50 hover:shadow-[0_10px_35px_-10px_rgba(16,185,129,0.3)]'

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateY,
        rotateX,
        transformStyle: 'preserve-3d',
      }}
      className={`relative rounded-2xl glass-panel p-6 transition-colors duration-300 ${glowStyles} ${className}`}
    >
      {/* Dynamic Specular Reflection Light */}
      {isHovered && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.15 }}
          exit={{ opacity: 0 }}
          style={{
            transform: 'translateZ(1px)',
            background:
              'radial-gradient(circle at center, rgba(255,255,255,0.8) 0%, transparent 70%)',
          }}
          className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden"
        />
      )}
      <div style={{ transform: 'translateZ(20px)' }} className="relative z-10">
        {children}
      </div>
    </motion.div>
  )
}
