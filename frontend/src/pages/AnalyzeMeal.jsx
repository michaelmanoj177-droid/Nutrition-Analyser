import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../services/api'
import Card3D from '../components/Card3D'
import Scanner3DEffect from '../components/Scanner3DEffect'
import {
  Utensils,
  Upload,
  Camera,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Dumbbell,
  Wheat,
  Droplet,
  Sparkles,
  Plus,
  Minus,
  RefreshCw,
  Layers,
} from 'lucide-react'

const AVAILABLE_FOOD_OPTIONS = [
  { label: 'Rice', value: 'Rice' },
  { label: 'Chicken Curry', value: 'Chicken Curry' },
  { label: 'Sambar', value: 'Sambar' },
  { label: 'Vegetables', value: 'Vegetables' },
  { label: 'Dal', value: 'Dal' },
  { label: 'Naan', value: 'Naan' },
  { label: 'Pizza', value: 'Pizza' },
  { label: 'Cheeseburger', value: 'Cheeseburger' },
  { label: 'Broccoli', value: 'Broccoli' },
  { label: 'Salad', value: 'Salad' },
  { label: 'Steak', value: 'Steak' },
  { label: 'Pasta', value: 'Pasta' },
  { label: 'Banana', value: 'Banana' },
]

export default function AnalyzeMeal() {
  const navigate = useNavigate()
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState(null)
  const [errorMsg, setErrorMsg] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)
  const [savingMeals, setSavingMeals] = useState(false)

  // Camera State
  const [cameraActive, setCameraActive] = useState(false)
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedFile(file)
      setPreviewUrl(URL.createObjectURL(file))
      setAnalysisResult(null)
      setErrorMsg(null)
      setSuccessMsg(null)
    }
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setCameraActive(true)
      setErrorMsg(null)
    } catch (err) {
      setErrorMsg('Could not access camera. Please allow camera permissions.')
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    setCameraActive(false)
  }

  const capturePhoto = () => {
    if (!videoRef.current) return
    const canvas = document.createElement('canvas')
    canvas.width = videoRef.current.videoWidth || 640
    canvas.height = videoRef.current.videoHeight || 480
    const ctx = canvas.getContext('2d')
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height)
    canvas.toBlob((blob) => {
      if (blob) {
        const capturedFile = new File([blob], `meal_capture_${Date.now()}.jpg`, { type: 'image/jpeg' })
        setSelectedFile(capturedFile)
        setPreviewUrl(URL.createObjectURL(capturedFile))
        stopCamera()
        setAnalysisResult(null)
      }
    }, 'image/jpeg')
  }

  const handleAnalyze = async () => {
    if (!selectedFile) return
    setAnalyzing(true)
    setErrorMsg(null)
    setSuccessMsg(null)

    const formData = new FormData()
    formData.append('image', selectedFile)

    try {
      const res = await api.post('/analyze-meal', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setAnalysisResult(res.data)
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Multi-food analysis failed. Please try again.')
    } finally {
      setAnalyzing(false)
    }
  }

  // Recalculate macro values when user edits portion size (g) or food item
  const handleQuantityChange = async (index, newQty) => {
    if (!analysisResult || !analysisResult.foods) return
    const qtyNum = Math.max(1, parseFloat(newQty) || 0)

    const updatedFoods = [...analysisResult.foods]
    updatedFoods[index].quantity = qtyNum

    try {
      const res = await api.post('/analyze-meal/recalculate', { foods: updatedFoods })
      setAnalysisResult((prev) => ({
        ...prev,
        foods: res.data.foods,
        total: res.data.total,
      }))
    } catch (err) {
      console.error('Recalculation error:', err)
    }
  }

  const handleFoodOverride = async (index, newFoodName) => {
    if (!analysisResult || !analysisResult.foods) return
    const updatedFoods = [...analysisResult.foods]
    updatedFoods[index].food_name = newFoodName
    updatedFoods[index].confidence = 0.99 // Manual override confidence

    try {
      const res = await api.post('/analyze-meal/recalculate', { foods: updatedFoods })
      setAnalysisResult((prev) => ({
        ...prev,
        foods: res.data.foods,
        total: res.data.total,
      }))
    } catch (err) {
      console.error('Recalculation error:', err)
    }
  }

  const handleAddToMeals = async () => {
    if (!analysisResult || !analysisResult.foods) return
    setSavingMeals(true)
    setErrorMsg(null)
    setSuccessMsg(null)

    try {
      // Log each detected food item into meal history
      for (const food of analysisResult.foods) {
        await api.post('/meals', {
          name: `${food.food_name} (${food.quantity}g)`,
          meal_type: 'lunch',
          calories: food.calories,
          protein: food.protein,
          carbs: food.carbohydrates,
          fat: food.fat,
        })
      }

      setSuccessMsg('🎉 Meal items successfully logged to your daily dashboard!')
      setTimeout(() => {
        navigate('/dashboard')
      }, 1500)
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to save meals to history.')
    } finally {
      setSavingMeals(false)
    }
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-panel p-6 rounded-3xl border border-emerald-500/20 shadow-2xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              <Utensils className="w-5 h-5" />
            </span>
            <span className="font-display font-bold text-xs uppercase tracking-widest text-emerald-400">
              Multi-Food Matrix Engine
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight">
            🍽️ Analyze Full Meal
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Upload a photo of your full meal plate to detect individual foods, estimate portion weights, and calculate total meal macros.
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedFile(null)
            setPreviewUrl(null)
            setAnalysisResult(null)
            stopCamera()
          }}
          className="self-start md:self-auto px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-white/10 flex items-center gap-2 transition-all active:scale-95"
        >
          <RefreshCw className="w-4 h-4" />
          Reset Scanner
        </button>
      </div>

      {/* Input Section (Upload or Camera) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Upload & Camera Controls */}
        <Card3D className="p-6">
          <h2 className="font-display font-bold text-sm text-white mb-4 flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            1. Select or Capture Meal Photo
          </h2>

          {!cameraActive ? (
            <div className="space-y-4">
              <label className="border-2 border-dashed border-emerald-500/30 hover:border-emerald-400 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer bg-slate-900/40 hover:bg-slate-900/80 transition-all group">
                <Upload className="w-10 h-10 text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold text-slate-200">
                  Click to upload meal photo
                </span>
                <span className="text-[10px] text-slate-400 mt-1">
                  Supports PNG, JPG, WEBP (Max 8MB)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              <div className="flex items-center gap-3">
                <span className="h-px bg-white/10 flex-1" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  OR
                </span>
                <span className="h-px bg-white/10 flex-1" />
              </div>

              <button
                onClick={startCamera}
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-500/30 text-emerald-300 font-semibold text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <Camera className="w-4 h-4" />
                Take Photo with Camera
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-emerald-500/40">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-[240px] object-cover"
                />
                <Scanner3DEffect active={true} />
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={capturePhoto}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg"
                >
                  <Camera className="w-4 h-4" />
                  Capture Photo
                </button>
                <button
                  onClick={stopCamera}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 text-slate-400 text-xs font-semibold hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Analyze Button */}
          {selectedFile && !analyzing && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={handleAnalyze}
              className="w-full mt-5 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(16,185,129,0.4)] hover:shadow-[0_0_35px_rgba(16,185,129,0.6)] transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-slate-950 animate-pulse" />
              Analyze Full Meal
            </motion.button>
          )}
        </Card3D>

        {/* Image Preview & Holographic Laser Scanner */}
        <Card3D className="p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display font-bold text-sm text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              2. Meal Photo Preview
            </h2>

            {previewUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-emerald-500/30 bg-slate-950 min-h-[220px] flex items-center justify-center">
                <img
                  src={analysisResult?.annotated_image || previewUrl}
                  alt="Meal Preview"
                  className="w-full h-[250px] object-cover rounded-2xl"
                />
                <Scanner3DEffect active={analyzing} />
              </div>
            ) : (
              <div className="h-[250px] rounded-2xl border border-white/5 bg-slate-900/40 flex flex-col items-center justify-center text-slate-500 text-xs gap-2">
                <Utensils className="w-8 h-8 opacity-40 text-emerald-400" />
                <span>Upload a meal photo to view preview</span>
              </div>
            )}
          </div>

          {analyzing && (
            <div className="mt-4 p-3 bg-slate-950/80 rounded-xl border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2 animate-pulse">
              <Sparkles className="w-4 h-4 animate-spin text-amber-400" />
              <span>Detecting multi-food regions & calculating macros…</span>
            </div>
          )}
        </Card3D>
      </div>

      {/* Error & Success Messages */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Detection Results & Portion Recalculation UI */}
      {analysisResult && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Individual Detected Food Cards Grid */}
          <div>
            <h2 className="text-lg font-display font-bold text-white mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              Detected Foods ({analysisResult.foods.length} items found)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {analysisResult.foods.map((food, idx) => {
                const isLowConfidence = food.confidence < 0.7

                return (
                  <Card3D key={food.id || idx} className="p-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      {/* Food Card Header */}
                      <div className="flex items-center justify-between">
                        <span className="font-display font-bold text-sm text-emerald-300 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-emerald-400" />
                          {food.food_name}
                        </span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                          {Math.round(food.confidence * 100)}% Match
                        </span>
                      </div>

                      {/* Low Confidence Warning & Food Manual Override Dropdown */}
                      {isLowConfidence && (
                        <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px]">
                          <div className="flex items-center gap-1 mb-1 font-bold">
                            <AlertTriangle className="w-3 h-3 text-amber-400" />
                            Food identification uncertain
                          </div>
                          <select
                            value={food.food_name}
                            onChange={(e) => handleFoodOverride(idx, e.target.value)}
                            className="w-full mt-1 bg-slate-900 border border-slate-700 text-white rounded-lg p-1 text-[11px] focus:outline-none focus:border-amber-400"
                          >
                            {AVAILABLE_FOOD_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Editable Portion Quantity (g) Input */}
                      <div className="bg-slate-950/60 p-2.5 rounded-xl border border-white/5 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                          <span>Portion Weight:</span>
                          <span className="text-emerald-400 font-bold">{food.quantity} g</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleQuantityChange(idx, food.quantity - 10)}
                            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <input
                            type="number"
                            value={food.quantity}
                            onChange={(e) => handleQuantityChange(idx, e.target.value)}
                            className="flex-1 bg-slate-900 border border-slate-700 focus:border-emerald-400 rounded-lg px-2 py-1 text-center text-xs text-white font-bold"
                          />
                          <button
                            onClick={() => handleQuantityChange(idx, food.quantity + 10)}
                            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Individual Food Macros */}
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 pt-1">
                        <div className="bg-slate-900/80 p-2 rounded-xl border border-amber-500/20">
                          <span className="block text-[10px] text-slate-400 font-medium">Calories</span>
                          <span className="font-bold text-amber-400">{food.calories} kcal</span>
                        </div>
                        <div className="bg-slate-900/80 p-2 rounded-xl border border-emerald-500/20">
                          <span className="block text-[10px] text-slate-400 font-medium">Protein</span>
                          <span className="font-bold text-emerald-300">{food.protein} g</span>
                        </div>
                      </div>
                    </div>
                  </Card3D>
                )
              })}
            </div>
          </div>

          {/* Total Meal Summary Card & Batch Save Button */}
          <Card3D className="p-6 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/40 border-emerald-500/40 shadow-2xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-extrabold uppercase tracking-wider border border-emerald-500/30">
                  Total Meal Nutrition
                </span>
                <h3 className="text-xl font-display font-extrabold text-white">
                  Aggregated Meal Total
                </h3>
                <p className="text-xs text-slate-400">
                  Combined nutritional value for all {analysisResult.foods.length} detected food portions.
                </p>
              </div>

              {/* Total Macros Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-900/90 p-3 rounded-2xl border border-amber-500/30 text-center min-w-[100px]">
                  <Flame className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                  <span className="block text-[10px] text-slate-400 uppercase font-bold">Calories</span>
                  <span className="text-lg font-black text-amber-300">{analysisResult.total.calories}</span>
                  <span className="text-[10px] text-slate-400"> kcal</span>
                </div>

                <div className="bg-slate-900/90 p-3 rounded-2xl border border-emerald-500/30 text-center min-w-[100px]">
                  <Dumbbell className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                  <span className="block text-[10px] text-slate-400 uppercase font-bold">Protein</span>
                  <span className="text-lg font-black text-emerald-300">{analysisResult.total.protein}</span>
                  <span className="text-[10px] text-slate-400"> g</span>
                </div>

                <div className="bg-slate-900/90 p-3 rounded-2xl border border-cyan-500/30 text-center min-w-[100px]">
                  <Wheat className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
                  <span className="block text-[10px] text-slate-400 uppercase font-bold">Carbs</span>
                  <span className="text-lg font-black text-cyan-300">{analysisResult.total.carbohydrates}</span>
                  <span className="text-[10px] text-slate-400"> g</span>
                </div>

                <div className="bg-slate-900/90 p-3 rounded-2xl border border-purple-500/30 text-center min-w-[100px]">
                  <Droplet className="w-4 h-4 text-purple-400 mx-auto mb-1" />
                  <span className="block text-[10px] text-slate-400 uppercase font-bold">Fat</span>
                  <span className="text-lg font-black text-purple-300">{analysisResult.total.fat}</span>
                  <span className="text-[10px] text-slate-400"> g</span>
                </div>
              </div>
            </div>

            {/* Add to Today's Meals Trigger */}
            <div className="mt-6 pt-4 border-t border-white/10 flex justify-end">
              <button
                onClick={handleAddToMeals}
                disabled={savingMeals}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(16,185,129,0.5)] hover:shadow-[0_0_35px_rgba(16,185,129,0.7)] transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-slate-950" />
                {savingMeals ? 'Logging Meals…' : "Add to Today's Meals"}
              </button>
            </div>
          </Card3D>
        </motion.div>
      )}
    </div>
  )
}
