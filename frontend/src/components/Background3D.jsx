import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function Background3D() {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x080d19, 0.018) // Atmospheric deep space fog

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    )
    camera.position.set(0, 0, 20)

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
      renderer.setSize(window.innerWidth, window.innerHeight)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      container.appendChild(renderer.domElement)
    } catch (e) {
      console.warn('WebGL initialization skipped on mobile browser:', e)
      return
    }

    // 2. Master 3D Hyper-Tunnel Group
    const tunnelGroup = new THREE.Group()
    scene.add(tunnelGroup)

    // Tunnel Ring Parameters
    const numRings = 45
    const ringSpacing = 3.5
    const rings = []

    const colorPalette = [0x10b981, 0x059669, 0xf59e0b, 0x06b6d4, 0x34d399]

    for (let i = 0; i < numRings; i++) {
      const zPos = -i * ringSpacing
      const colorHex = colorPalette[i % colorPalette.length]

      // Concentric Torus Wireframe Ring
      const ringGeo = new THREE.TorusGeometry(8.5 + (i % 3) * 0.4, 0.08, 12, 48)
      const ringMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        wireframe: true,
        transparent: true,
        opacity: Math.max(0.15, 1 - (i / numRings) * 0.85),
      })
      const ringMesh = new THREE.Mesh(ringGeo, ringMat)
      ringMesh.position.z = zPos
      ringMesh.rotation.z = i * 0.15

      tunnelGroup.add(ringMesh)
      rings.push({ mesh: ringMesh, initialZ: zPos, rotSpeed: (i % 2 === 0 ? 1 : -1) * 0.008 })

      // Inner Polygonal HUD Ring for tech detail
      if (i % 3 === 0) {
        const hudGeo = new THREE.RingGeometry(6.5, 6.7, 8)
        const hudMat = new THREE.MeshBasicMaterial({
          color: colorHex,
          wireframe: true,
          transparent: true,
          opacity: 0.25,
          side: THREE.DoubleSide,
        })
        const hudMesh = new THREE.Mesh(hudGeo, hudMat)
        hudMesh.position.z = zPos
        hudMesh.rotation.z = -i * 0.2
        tunnelGroup.add(hudMesh)
        rings.push({ mesh: hudMesh, initialZ: zPos, rotSpeed: 0.005 })
      }
    }

    // 3. Ascending Energy Particle Streams inside Tunnel
    const particleCount = 350
    const particleGeo = new THREE.BufferGeometry()
    const particlePos = new Float32Array(particleCount * 3)
    const particleSpeeds = new Float32Array(particleCount)

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = 1.5 + Math.random() * 6.5
      particlePos[i * 3] = Math.cos(angle) * radius     // X
      particlePos[i * 3 + 1] = Math.sin(angle) * radius // Y
      particlePos[i * 3 + 2] = -Math.random() * 140     // Z (tunnel depth)
      particleSpeeds[i] = 0.3 + Math.random() * 0.5
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3))

    const particleMat = new THREE.PointsMaterial({
      size: 0.45,
      color: 0x34d399,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    })

    const particleSystem = new THREE.Points(particleGeo, particleMat)
    scene.add(particleSystem)

    // 4. Ambient & Point Lights
    const ambientLight = new THREE.AmbientLight(0x065f46, 0.8)
    scene.add(ambientLight)

    const tunnelLight = new THREE.PointLight(0x10b981, 3.0, 80)
    tunnelLight.position.set(0, 0, 10)
    scene.add(tunnelLight)

    // 5. Mouse Interactive Camera Steering
    let mouseX = 0
    let mouseY = 0
    let targetX = 0
    let targetY = 0

    const handleMouseMove = (e) => {
      mouseX = (e.clientX - window.innerWidth / 2) * 0.006
      mouseY = (e.clientY - window.innerHeight / 2) * 0.006
    }

    window.addEventListener('mousemove', handleMouseMove)

    // 6. Resize Handler
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }

    window.addEventListener('resize', handleResize)

    // 7. Animation Loop
    let animationFrameId
    const clock = new THREE.Clock()

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)
      const elapsedTime = clock.getElapsedTime()

      // Smooth Camera Steering Lerp
      targetX += (mouseX - targetX) * 0.05
      targetY += (mouseY - targetY) * 0.05

      camera.position.x = targetX
      camera.position.y = -targetY
      camera.rotation.z = targetX * 0.05

      // Infinite Fly-Through Tunnel Motion
      const positions = particleSystem.geometry.attributes.position.array

      for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 2] += particleSpeeds[i] // Move towards camera (Z)

        // Reset particle to deep tunnel back when it passes camera
        if (positions[i * 3 + 2] > 20) {
          positions[i * 3 + 2] = -140
        }
      }
      particleSystem.geometry.attributes.position.needsUpdate = true

      // Rotate Ring Elements
      rings.forEach((r) => {
        r.mesh.rotation.z += r.rotSpeed
      })

      // Slowly rotate entire tunnel
      tunnelGroup.rotation.z = elapsedTime * 0.05

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', handleResize)
      cancelAnimationFrame(animationFrameId)
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement)
      }
      particleGeo.dispose()
      particleMat.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      style={{ opacity: 0.95 }}
    />
  )
}
