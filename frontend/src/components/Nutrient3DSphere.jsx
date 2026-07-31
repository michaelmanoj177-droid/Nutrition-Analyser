import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export default function Nutrient3DSphere({ protein = 30, carbs = 50, fat = 20, totalCalories = 2000 }) {
  const containerRef = useRef(null)
  const [activeMacro, setActiveMacro] = useState(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const width = container.clientWidth || 300
    const height = container.clientHeight || 260

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100)
    camera.position.set(0, 0, 14)

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(renderer.domElement)

    // Central Core Sphere (Nucleus)
    const nucleusGeo = new THREE.IcosahedronGeometry(2.2, 3)
    const nucleusMat = new THREE.MeshPhongMaterial({
      color: 0x10b981,
      emissive: 0x047857,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
    })
    const nucleus = new THREE.Mesh(nucleusGeo, nucleusMat)
    scene.add(nucleus)

    // Inner glowing sphere
    const innerGeo = new THREE.SphereGeometry(1.6, 32, 32)
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.25,
    })
    const innerSphere = new THREE.Mesh(innerGeo, innerMat)
    scene.add(innerSphere)

    // Macro Rings Creation
    const createMacroRing = (radius, color, tiltX, tiltY) => {
      const ringGroup = new THREE.Group()
      const ringGeo = new THREE.TorusGeometry(radius, 0.12, 16, 100)
      const ringMat = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.2,
        metalness: 0.8,
        emissive: color,
        emissiveIntensity: 0.5,
      })
      const ringMesh = new THREE.Mesh(ringGeo, ringMat)
      ringGroup.add(ringMesh)

      // Orbiting Satellite Sphere
      const satGeo = new THREE.SphereGeometry(0.35, 16, 16)
      const satMat = new THREE.MeshBasicMaterial({ color: color })
      const satMesh = new THREE.Mesh(satGeo, satMat)
      satMesh.position.x = radius
      ringGroup.add(satMesh)

      ringGroup.rotation.x = tiltX
      ringGroup.rotation.y = tiltY

      scene.add(ringGroup)
      return { group: ringGroup, sat: satMesh, radius }
    }

    const proteinRing = createMacroRing(3.4, 0x10b981, Math.PI / 4, Math.PI / 6) // Emerald
    const carbsRing = createMacroRing(4.2, 0xf59e0b, -Math.PI / 3, Math.PI / 4) // Amber
    const fatRing = createMacroRing(5.0, 0x06b6d4, Math.PI / 6, -Math.PI / 3) // Cyan

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8)
    scene.add(ambientLight)

    const pointLight = new THREE.PointLight(0x34d399, 2, 20)
    pointLight.position.set(5, 5, 5)
    scene.add(pointLight)

    const backLight = new THREE.PointLight(0xf59e0b, 1.5, 20)
    backLight.position.set(-5, -5, -5)
    scene.add(backLight)

    // Animation loop
    let animationFrameId
    const clock = new THREE.Clock()

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)
      const elapsedTime = clock.getElapsedTime()

      // Rotate Nucleus
      nucleus.rotation.x = elapsedTime * 0.2
      nucleus.rotation.y = elapsedTime * 0.3
      innerSphere.rotation.y = -elapsedTime * 0.15

      // Rotate Rings & Satellites
      proteinRing.group.rotation.z = elapsedTime * 0.5
      carbsRing.group.rotation.z = -elapsedTime * 0.4
      fatRing.group.rotation.z = elapsedTime * 0.3

      renderer.render(scene, camera)
    }

    animate()

    // Resize Handler
    const handleResize = () => {
      if (!container) return
      const w = container.clientWidth
      const h = container.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      cancelAnimationFrame(animationFrameId)
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement)
      }
      nucleusGeo.dispose()
      nucleusMat.dispose()
      innerGeo.dispose()
      innerMat.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <div className="relative w-full h-[240px] flex items-center justify-center">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-black font-display text-white tracking-wider drop-shadow-md">
          {totalCalories}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-widest text-emerald-400">
          KCAL TOTAL
        </span>
      </div>
      
      {/* Mini Legend */}
      <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-4 text-xs font-medium">
        <span className="flex items-center gap-1 text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400" />
          Protein: {protein}g
        </span>
        <span className="flex items-center gap-1 text-amber-400">
          <span className="w-2 h-2 rounded-full bg-amber-400 shadow-sm shadow-amber-400" />
          Carbs: {carbs}g
        </span>
        <span className="flex items-center gap-1 text-cyan-400">
          <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-sm shadow-cyan-400" />
          Fat: {fat}g
        </span>
      </div>
    </div>
  )
}
