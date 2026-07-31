import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import api from '../services/api'
import { Card, Spinner, Toast, Button3D, Badge } from '../components/ui'
import Card3D from '../components/Card3D'
import confetti from 'canvas-confetti'
import { User, Activity, Target, Flame, HeartPulse, CheckCircle2 } from 'lucide-react'

export default function Profile() {
  const [loading, setLoading] = useState(true)
  const [metrics, setMetrics] = useState(null)
  const [toast, setToast] = useState(null)
  const { register, handleSubmit, reset } = useForm()

  useEffect(() => {
    api
      .get('/profile/')
      .then((res) => {
        reset(res.data)
        setMetrics(res.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [reset])

  const onSubmit = async (data) => {
    try {
      const res = await api.put('/profile/', {
        ...data,
        age: Number(data.age),
        height_cm: Number(data.height_cm),
        weight_kg: Number(data.weight_kg),
      })
      setMetrics(res.data)
      
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#10b981', '#f59e0b', '#06b6d4'],
      })

      setToast({ message: 'Biological targets saved & updated!', kind: 'success' })
    } catch (err) {
      setToast({ message: err.response?.data?.error || 'Save failed', kind: 'error' })
    }
  }

  if (loading) return <Spinner label="Loading health profile matrix…" />

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="glass-panel-glow p-6 rounded-3xl flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="emerald">BIOMETRIC MATRIX</Badge>
            <span className="text-xs text-slate-400">BMR & TDEE Calculations</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-white mt-1">
            Personal Health Profile
          </h1>
          <p className="text-slate-300 text-sm mt-1">
            Configure your biometrics to tune your daily 3D calorie & macro targets.
          </p>
        </div>
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hidden sm:block">
          <User className="w-8 h-8" />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Form Card */}
        <Card3D glowColor="emerald" className="md:col-span-2">
          <h2 className="font-display text-lg font-bold text-white flex items-center gap-2 mb-6">
            <Activity className="w-5 h-5 text-emerald-400" /> Biometric Metrics
          </h2>

          <form onSubmit={handleSubmit(onSubmit)} className="grid sm:grid-cols-2 gap-5">
            <Field label="Age (Years)">
              <input
                type="number"
                {...register('age', { required: true })}
                className="input-3d"
                placeholder="25"
              />
            </Field>

            <Field label="Gender">
              <select {...register('gender', { required: true })} className="input-3d">
                <option value="male" className="bg-slate-900">Male</option>
                <option value="female" className="bg-slate-900">Female</option>
                <option value="other" className="bg-slate-900">Other</option>
              </select>
            </Field>

            <Field label="Height (cm)">
              <input
                type="number"
                step="0.1"
                {...register('height_cm', { required: true })}
                className="input-3d"
                placeholder="175"
              />
            </Field>

            <Field label="Weight (kg)">
              <input
                type="number"
                step="0.1"
                {...register('weight_kg', { required: true })}
                className="input-3d"
                placeholder="70"
              />
            </Field>

            <Field label="Activity Level">
              <select {...register('activity_level', { required: true })} className="input-3d">
                <option value="sedentary" className="bg-slate-900">Sedentary (little/no exercise)</option>
                <option value="light" className="bg-slate-900">Light (1-3 days/week)</option>
                <option value="moderate" className="bg-slate-900">Moderate (3-5 days/week)</option>
                <option value="active" className="bg-slate-900">Active (6-7 days/week)</option>
                <option value="very_active" className="bg-slate-900">Very active (intense exercise)</option>
              </select>
            </Field>

            <Field label="Goal Direction">
              <select {...register('goal', { required: true })} className="input-3d">
                <option value="lose_weight" className="bg-slate-900">Lose Weight</option>
                <option value="maintain" className="bg-slate-900">Maintain Weight</option>
                <option value="gain_weight" className="bg-slate-900">Gain Weight</option>
              </select>
            </Field>

            <Field label="Dietary Preference" className="sm:col-span-2">
              <select {...register('dietary_preference')} className="input-3d">
                <option value="none" className="bg-slate-900">No preference</option>
                <option value="vegetarian" className="bg-slate-900">Vegetarian</option>
                <option value="vegan" className="bg-slate-900">Vegan</option>
                <option value="keto" className="bg-slate-900">Keto</option>
                <option value="paleo" className="bg-slate-900">Paleo</option>
                <option value="mediterranean" className="bg-slate-900">Mediterranean</option>
              </select>
            </Field>

            <div className="sm:col-span-2 pt-2">
              <Button3D type="submit" variant="primary" className="w-full sm:w-auto">
                <CheckCircle2 className="w-4 h-4" /> Save Biometric Profile
              </Button3D>
            </div>
          </form>
        </Card3D>

        {/* Calculated Stats Box */}
        <Card3D glowColor="amber">
          <h3 className="font-display text-lg font-bold text-white flex items-center gap-2 mb-4">
            <HeartPulse className="w-5 h-5 text-amber-400" /> Calculated Targets
          </h3>

          {metrics ? (
            <div className="space-y-4 text-xs">
              <StatRow label="BMI Score" value={`${metrics.bmi} (${metrics.bmi_category})`} />
              <StatRow label="BMR (Basal)" value={`${metrics.bmr} kcal/day`} />
              <StatRow label="TDEE (Daily Total)" value={`${metrics.tdee} kcal/day`} />
              
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300">
                <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Daily Calorie Target</p>
                <p className="font-display text-2xl font-extrabold text-white mt-0.5">
                  {metrics.daily_calorie_target} <span className="text-sm font-semibold text-amber-400">kcal</span>
                </p>
              </div>

              {metrics.macro_targets && (
                <div className="pt-3 border-t border-white/10 space-y-2">
                  <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Target Macro Split</p>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300">
                      <span className="block font-bold text-white text-sm">{metrics.macro_targets.protein_g}g</span>
                      <span className="text-[10px] uppercase">Protein</span>
                    </div>
                    <div className="p-2 rounded-lg bg-amber-950/40 border border-amber-500/30 text-amber-300">
                      <span className="block font-bold text-white text-sm">{metrics.macro_targets.carbs_g}g</span>
                      <span className="text-[10px] uppercase">Carbs</span>
                    </div>
                    <div className="p-2 rounded-lg bg-cyan-950/40 border border-cyan-500/30 text-cyan-300">
                      <span className="block font-bold text-white text-sm">{metrics.macro_targets.fat_g}g</span>
                      <span className="text-[10px] uppercase">Fat</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              Save your profile metrics to generate your targets.
            </p>
          )}
        </Card3D>
      </div>

      <style>{`.input-3d {
        width: 100%;
        background-color: rgba(2, 6, 23, 0.8);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 0.75rem;
        padding: 0.5rem 0.85rem;
        font-size: 0.875rem;
        color: white;
        transition: all 0.2s ease;
      }
      .input-3d:focus {
        outline: none;
        border-color: #10b981;
        box-shadow: 0 0 15px rgba(16, 185, 129, 0.3);
      }`}</style>

      <Toast message={toast?.message} kind={toast?.kind} onClose={() => setToast(null)} />
    </div>
  )
}

function Field({ label, children, className = '' }) {
  return (
    <div className={className}>
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">{label}</label>
      {children}
    </div>
  )
}

function StatRow({ label, value }) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-white/5">
      <span className="text-slate-400 font-medium">{label}</span>
      <span className="font-bold text-white">{value}</span>
    </div>
  )
}
