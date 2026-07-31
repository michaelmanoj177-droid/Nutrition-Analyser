import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function Background3D() {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    )
    camera.position.set(0, 0, 35)

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(renderer.domElement)

    // 2. Master DNA Helix Group
    const dnaGroup = new THREE.Group()
    scene.add(dnaGroup)

    // DNA Parameters
    const numPairs = 80 // Length of DNA strand
    const radius = 5.8 // Helix radius
    const heightStep = 0.85 // Vertical distance between base pairs
    const twistAngle = 0.28 // Angle of twist per base pair step

    // PURE DARK GREEN COLOR PALETTE
    const darkGreenPrimary = 0x059669  // Rich Dark Emerald
    const darkGreenSecondary = 0x047857 // Deep Cyber Green
    const darkGreenGlow = 0x10b981      // Neon Green Highlight
    const darkGreenDeep = 0x065f46      // Dark Forest Green

    // Geometries
    const backboneGeo = new THREE.SphereGeometry(0.38, 16, 16)
    const baseSphereGeo = new THREE.SphereGeometry(0.24, 12, 12)

    // Dark Green Materials
    const matStrand1 = new THREE.MeshPhongMaterial({
      color: darkGreenPrimary,
      emissive: darkGreenSecondary,
      emissiveIntensity: 0.5,
      shininess: 100,
    })

    const matStrand2 = new THREE.MeshPhongMaterial({
      color: darkGreenSecondary,
      emissive: darkGreenDeep,
      emissiveIntensity: 0.5,
      shininess: 100,
    })

    const strand1Nodes = []
    const strand2Nodes = []

    for (let i = 0; i < numPairs; i++) {
      const angle = i * twistAngle
      const y = (i - numPairs / 2) * heightStep

      // Strand 1 Position
      const x1 = Math.sin(angle) * radius
      const z1 = Math.cos(angle) * radius

      // Strand 2 Position (180 deg out of phase)
      const x2 = Math.sin(angle + Math.PI) * radius
      const z2 = Math.cos(angle + Math.PI) * radius

      // Create Backbone Spheres
      const node1 = new THREE.Mesh(backboneGeo, matStrand1)
      node1.position.set(x1, y, z1)
      dnaGroup.add(node1)
      strand1Nodes.push(node1.position)

      const node2 = new THREE.Mesh(backboneGeo, matStrand2)
      node2.position.set(x2, y, z2)
      dnaGroup.add(node2)
      strand2Nodes.push(node2.position)

      // Connecting Nucleotide Rung (Pure Dark Green Base Pair Line)
      const rungGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x1, y, z1),
        new THREE.Vector3(x2, y, z2),
      ])
      const rungMat = new THREE.LineBasicMaterial({
        color: darkGreenGlow,
        transparent: true,
        opacity: 0.45,
      })
      const rungLine = new THREE.Line(rungGeo, rungMat)
      dnaGroup.add(rungLine)

      // Base Pair Atom Spheres along the rung (Dark Green)
      const midRatio = 0.35
      const baseAtom1 = new THREE.Mesh(
        baseSphereGeo,
        new THREE.MeshBasicMaterial({ color: darkGreenPrimary })
      )
      baseAtom1.position.set(x1 * (1 - midRatio), y, z1 * (1 - midRatio))
      dnaGroup.add(baseAtom1)

      const baseAtom2 = new THREE.Mesh(
        baseSphereGeo,
        new THREE.MeshBasicMaterial({ color: darkGreenSecondary })
      )
      baseAtom2.position.set(x2 * (1 - midRatio), y, z2 * (1 - midRatio))
      dnaGroup.add(baseAtom2)
    }

    // Connect Backbone Curves (Dark Green Ribbon Tubes)
    const curve1 = new THREE.CatmullRomCurve3(strand1Nodes)
    const curve2 = new THREE.CatmullRomCurve3(strand2Nodes)

    const tubeGeo1 = new THREE.TubeGeometry(curve1, numPairs * 2, 0.12, 8, false)
    const tubeGeo2 = new THREE.TubeGeometry(curve2, numPairs * 2, 0.12, 8, false)

    const tubeMat1 = new THREE.MeshBasicMaterial({ color: darkGreenPrimary, transparent: true, opacity: 0.35 })
    const tubeMat2 = new THREE.MeshBasicMaterial({ color: darkGreenSecondary, transparent: true, opacity: 0.35 })

    dnaGroup.add(new THREE.Mesh(tubeGeo1, tubeMat1))
    dnaGroup.add(new THREE.Mesh(tubeGeo2, tubeMat2))

    // 3. Floating Dark Green Bio-Particle Dust
    const dustCount = 160
    const dustGeo = new THREE.BufferGeometry()
    const dustPos = new Float32Array(dustCount * 3)

    for (let i = 0; i < dustCount * 3; i++) {
      dustPos[i] = (Math.random() - 0.5) * 65
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
    const dustMat = new THREE.PointsMaterial({
      size: 0.4,
      color: darkGreenGlow,
      transparent: true,
      opacity: 0.4,
      blending: THREE.AdditiveBlending,
    })
    const dustCloud = new THREE.Points(dustGeo, dustMat)
    scene.add(dustCloud)

    // 4. Pure Dark Green Lighting
    const ambientLight = new THREE.AmbientLight(darkGreenDeep, 0.9)
    scene.add(ambientLight)

    const greenLight1 = new THREE.PointLight(darkGreenPrimary, 2.5, 60)
    greenLight1.position.set(15, 15, 15)
    scene.add(greenLight1)

    const greenLight2 = new THREE.PointLight(darkGreenSecondary, 2.0, 60)
    greenLight2.position.set(-15, -15, -10)
    scene.add(greenLight2)

    // 5. Mouse Parallax Control
    let mouseX = 0
    let mouseY = 0
    let targetX = 0
    let targetY = 0

    const handleMouseMove = (e) => {
      mouseX = (e.clientX - window.innerWidth / 2) * 0.0008
      mouseY = (e.clientY - window.innerHeight / 2) * 0.0008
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

      // Smooth Mouse Lerp
      targetX += (mouseX - targetX) * 0.05
      targetY += (mouseY - targetY) * 0.05

      // Continuous 3D Dark Green DNA Rotation & Mouse Parallax
      dnaGroup.rotation.y = elapsedTime * 0.35 + targetX * 1.5
      dnaGroup.rotation.x = Math.sin(elapsedTime * 0.2) * 0.15 + targetY * 1.5
      dnaGroup.rotation.z = Math.cos(elapsedTime * 0.15) * 0.1

      // Gentle Dust Floating
      dustCloud.rotation.y = elapsedTime * 0.03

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
      backboneGeo.dispose()
      baseSphereGeo.dispose()
      matStrand1.dispose()
      matStrand2.dispose()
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
