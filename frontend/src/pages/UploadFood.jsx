import React, { useState, useCallback } from 'react'
import api from '../services/api'
import { Card, Spinner, Toast, Button3D, Badge } from '../components/ui'
import Card3D from '../components/Card3D'
import Scanner3DEffect from '../components/Scanner3DEffect'
import confetti from 'canvas-confetti'
import { Camera, Upload, Sparkles, CheckCircle2, AlertCircle, PlusCircle } from 'lucide-react'

export default function UploadFood() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const [dragOver, setDragOver] = useState(false)

  const handleFile = (f) => {
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
    setResult(null)
  }

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files?.[0])
  }, [])

  const analyze = async () => {
    if (!file) return
    setLoading(true)
    setResult(null)
    try {
      const formData = new FormData()
      formData.append('image', file)
      const res = await api.post('/predict-food/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setResult(res.data)
    } catch (err) {
      setToast({
        message: err.response?.data?.error || 'AI prediction failed',
        kind: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  const logMeal = async () => {
    if (!result?.nutrition) return
    try {
      await api.post('/meals/', {
        meal_type: 'snack',
        food_name: result.label,
        calories: result.nutrition.calories,
        protein_g: result.nutrition.protein_g,
        carbs_g: result.nutrition.carbs_g,
        fat_g: result.nutrition.fat_g,
        fiber_g: result.nutrition.fiber_g,
        source: 'image_prediction',
      })
      
      // Trigger Confetti Celebration
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#f59e0b', '#3b82f6'],
      })

      setToast({ message: 'Meal logged to your 3D Matrix!', kind: 'success' })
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
            <Badge variant="emerald">AI VISION 3D</Badge>
            <span className="text-xs text-slate-400">MobileNet V2 Recognition</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-white mt-1">
            Visual Food Analyzer
          </h1>
          <p className="text-slate-300 text-sm mt-1">
            Scan your dish photo to identify macronutrients with machine learning.
          </p>
        </div>
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hidden sm:block">
          <Camera className="w-8 h-8" />
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Upload & Dropzone */}
        <Card3D glowColor="emerald">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-emerald-400" /> Upload Food Image
            </h2>
            <Badge variant="cyan">RAW IMAGE</Badge>
          </div>

          <label
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            className={`relative flex flex-col items-center justify-center min-h-[240px] border-2 border-dashed rounded-2xl p-6 cursor-pointer transition-all duration-300 ${
              dragOver
                ? 'border-emerald-400 bg-emerald-950/40 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                : preview
                ? 'border-emerald-500/40 bg-slate-900/60'
                : 'border-slate-700 bg-slate-900/40 hover:border-emerald-500/50 hover:bg-slate-900/80'
            }`}
          >
            {preview ? (
              <div className="relative w-full h-56 flex items-center justify-center">
                <img
                  src={preview}
                  alt="preview"
                  className="max-h-full max-w-full rounded-xl object-contain shadow-2xl border border-white/10"
                />
                {loading && (
                  <div className="absolute inset-0 rounded-xl overflow-hidden">
                    <Scanner3DEffect label="ANALYZING MACROS" />
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center text-center p-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-3 animate-float">
                  <Camera className="w-8 h-8" />
                </div>
                <span className="text-sm font-semibold text-slate-200">
                  Drag & drop image here
                </span>
                <span className="text-xs text-slate-400 mt-1">
                  Supports PNG, JPG, or WEBP formats
                </span>
              </div>
            )}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </label>

          <Button3D
            onClick={analyze}
            disabled={!file || loading}
            className="mt-5 w-full"
            variant="primary"
          >
            {loading ? <Spinner label="Inference active…" /> : <><Sparkles className="w-4 h-4" /> Run AI Recognition</>}
          </Button3D>
        </Card3D>

        {/* Prediction Results */}
        <Card3D glowColor={result?.recognized ? 'emerald' : 'amber'}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" /> AI Matrix Output
            </h3>
            {result && (
              <Badge variant={result.recognized ? 'emerald' : 'amber'}>
                {result.recognized ? 'RECOGNIZED' : 'UNCERTAIN'}
              </Badge>
            )}
          </div>

          {!result && !loading && (
            <div className="flex flex-col items-center justify-center min-h-[240px] text-center p-6 text-slate-400 border border-dashed border-slate-800 rounded-2xl">
              <Sparkles className="w-10 h-10 opacity-30 text-emerald-400 mb-2" />
              <p className="text-sm">Upload a dish photo and click "Run AI Recognition".</p>
            </div>
          )}

          {result && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900/80 border border-emerald-500/30 flex items-center justify-between">
                <div>
                  <span className="text-xs uppercase font-bold tracking-wider text-slate-400">Identified Item</span>
                  <p className="font-display text-xl font-extrabold text-white capitalize">{result.label}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs uppercase font-bold tracking-wider text-slate-400">Confidence</span>
                  <p className="font-display text-lg font-bold text-emerald-400">
                    {(result.confidence * 100).toFixed(1)}%
                  </p>
                </div>
              </div>

              {result.recognized && result.nutrition ? (
                <>
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <StatBox label="Calories" value={`${result.nutrition.calories} kcal`} variant="emerald" />
                    <StatBox label="Protein" value={`${result.nutrition.protein_g} g`} variant="cyan" />
                    <StatBox label="Carbs" value={`${result.nutrition.carbs_g} g`} variant="amber" />
                    <StatBox label="Fat" value={`${result.nutrition.fat_g} g`} variant="purple" />
                    <StatBox label="Serving Portion" value={result.nutrition.serving} full />
                  </div>

                  <Button3D onClick={logMeal} className="w-full mt-4" variant="amber">
                    <PlusCircle className="w-4 h-4" /> Log Meal to History
                  </Button3D>
                </>
              ) : (
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
                  <div>
                    <p className="font-semibold text-amber-200">Uncertain Prediction</p>
                    <p className="mt-1 opacity-90">{result.message}</p>
                  </div>
                </div>
              )}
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
