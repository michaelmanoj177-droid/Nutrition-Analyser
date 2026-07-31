import React, { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import api from '../services/api'
import { Card, Toast, Button3D, Badge } from '../components/ui'
import Card3D from '../components/Card3D'
import Scanner3DEffect from '../components/Scanner3DEffect'
import confetti from 'canvas-confetti'
import { Barcode, Camera, Search, PlusCircle, AlertCircle, PackageCheck } from 'lucide-react'

const SCANNER_ID = 'barcode-scanner-region'

export default function BarcodeScanner() {
  const scannerRef = useRef(null)
  const [scanning, setScanning] = useState(false)
  const [manualCode, setManualCode] = useState('')
  const [product, setProduct] = useState(null)
  const [toast, setToast] = useState(null)
  const [cameraError, setCameraError] = useState('')

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {})
      }
    }
  }, [])

  const lookup = async (barcode) => {
    try {
      const res = await api.post('/barcode/', { barcode })
      setProduct(res.data)
    } catch (err) {
      setToast({
        message: err.response?.data?.error || 'Barcode lookup failed',
        kind: 'error',
      })
    }
  }

  const startScanning = async () => {
    setCameraError('')
    try {
      const html5QrCode = new Html5Qrcode(SCANNER_ID)
      scannerRef.current = html5QrCode
      setScanning(true)
      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 150 } },
        async (decodedText) => {
          await html5QrCode.stop()
          setScanning(false)
          lookup(decodedText)
        },
        () => {} // ignore per-frame scan failures
      )
    } catch (err) {
      setScanning(false)
      setCameraError(
        'Could not access camera (HTTPS / camera permission required). You can enter the barcode manually below.'
      )
    }
  }

  const stopScanning = async () => {
    if (scannerRef.current) {
      await scannerRef.current.stop().catch(() => {})
    }
    setScanning(false)
  }

  const logProduct = async () => {
    if (!product) return
    try {
      await api.post('/meals/', {
        meal_type: 'snack',
        food_name: product.product_name || `Barcode ${product.barcode}`,
        calories: product.calories,
        protein_g: product.protein_g,
        carbs_g: product.carbs_g,
        fat_g: product.fat_g,
        fiber_g: product.fiber_g,
        source: 'barcode',
      })

      // Confetti celebration
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#10b981', '#06b6d4'],
      })

      setToast({ message: 'Barcode product logged to 3D Matrix!', kind: 'success' })
    } catch (err) {
      setToast({ message: err.response?.data?.error || 'Could not log meal', kind: 'error' })
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="glass-panel-glow p-6 rounded-3xl flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="amber">OPEN FOOD FACTS</Badge>
            <span className="text-xs text-slate-400">Global Barcode Database</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-white mt-1">
            Barcode 3D Matrix
          </h1>
          <p className="text-slate-300 text-sm mt-1">
            Scan package barcodes to retrieve verified instant nutrition facts.
          </p>
        </div>
        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 hidden sm:block">
          <Barcode className="w-8 h-8" />
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Scanner Control */}
        <Card3D glowColor="amber">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Camera className="w-5 h-5 text-amber-400" /> Live Viewfinder
            </h2>
            <Badge variant={scanning ? 'emerald' : 'amber'}>
              {scanning ? 'CAMERA LIVE' : 'IDLE'}
            </Badge>
          </div>

          <div className="relative rounded-2xl overflow-hidden min-h-[220px] bg-slate-900/60 border border-emerald-500/30">
            <div id={SCANNER_ID} className="w-full h-full min-h-[220px]" />
            {!scanning && (
              <div className="absolute inset-0 z-10">
                <Scanner3DEffect isScanning={false} label="CLICK START SCAN TO ENGAGE CAMERA" />
              </div>
            )}
          </div>

          {cameraError && (
            <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{cameraError}</span>
            </div>
          )}

          <div className="mt-4">
            {!scanning ? (
              <Button3D onClick={startScanning} className="w-full" variant="amber">
                <Camera className="w-4 h-4" /> Start Camera Scanner
              </Button3D>
            ) : (
              <Button3D onClick={stopScanning} className="w-full" variant="secondary">
                Stop Camera Scan
              </Button3D>
            )}
          </div>

          {/* Manual Input */}
          <div className="mt-6 pt-4 border-t border-white/10">
            <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider">
              Or Enter Barcode Manually
            </label>
            <div className="flex gap-2">
              <input
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="e.g. 737628064502"
                className="flex-1 bg-slate-950/80 border border-slate-700 focus:border-amber-400 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              <Button3D
                onClick={() => manualCode && lookup(manualCode)}
                variant="secondary"
                className="px-4"
              >
                <Search className="w-4 h-4" /> Look Up
              </Button3D>
            </div>
          </div>
        </Card3D>

        {/* Product Details Output */}
        <Card3D glowColor={product ? 'emerald' : 'cyan'}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <PackageCheck className="w-5 h-5 text-emerald-400" /> Scanned Product
            </h3>
            {product && <Badge variant="emerald">FOUND</Badge>}
          </div>

          {!product && (
            <div className="flex flex-col items-center justify-center min-h-[240px] text-center p-6 text-slate-400 border border-dashed border-slate-800 rounded-2xl">
              <Barcode className="w-12 h-12 opacity-30 text-amber-400 mb-2" />
              <p className="text-sm">Scan or enter a barcode to view detailed macro breakdown.</p>
            </div>
          )}

          {product && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900/80 border border-amber-500/30">
                <p className="font-display text-xl font-extrabold text-white">
                  {product.product_name || 'Unknown product'}
                </p>
                {product.brand && (
                  <p className="text-xs font-semibold text-amber-400 mt-1">{product.brand}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <StatBox label="Calories" value={`${product.calories} kcal`} variant="emerald" />
                <StatBox label="Protein" value={`${product.protein_g} g`} variant="cyan" />
                <StatBox label="Carbs" value={`${product.carbs_g} g`} variant="amber" />
                <StatBox label="Fat" value={`${product.fat_g} g`} variant="purple" />
                {product.serving_size && (
                  <StatBox label="Serving Portion" value={product.serving_size} full />
                )}
              </div>

              <Button3D onClick={logProduct} className="w-full mt-4" variant="primary">
                <PlusCircle className="w-4 h-4" /> Save to Meal History
              </Button3D>
            </div>
          )}
        </Card3D>
      </div>

      <Toast message={toast?.message} kind={toast?.kind} onClose={() => setToast(null)} />
    </div>
  )
}

function StatBox({ label, value, full, variant = 'emerald' }) {
  const border =
    variant === 'amber'
      ? 'border-amber-500/30 bg-amber-950/20 text-amber-300'
      : variant === 'cyan'
      ? 'border-cyan-500/30 bg-cyan-950/20 text-cyan-300'
      : variant === 'purple'
      ? 'border-purple-500/30 bg-purple-950/20 text-purple-300'
      : 'border-emerald-500/30 bg-emerald-950/20 text-emerald-300'

  return (
    <div className={`p-3 rounded-xl border ${border} ${full ? 'col-span-2' : ''}`}>
      <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">{label}</p>
      <p className="font-display text-base font-bold text-white mt-0.5">{value}</p>
    </div>
  )
}
