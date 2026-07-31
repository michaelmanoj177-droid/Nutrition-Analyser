import React, { useEffect, useState } from 'react'
import api from '../services/api'
import { Card, Spinner, Toast, Button3D, Badge } from '../components/ui'
import Card3D from '../components/Card3D'
import confetti from 'canvas-confetti'
import { UtensilsCrossed, Search, PlusCircle, Calendar, Sparkles } from 'lucide-react'

const MEAL_TYPES = ['breakfast', 'lunch', 'snack', 'dinner']

export default function MealHistory() {
  const [meals, setMeals] = useState([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState(null)

  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)

  const [form, setForm] = useState({
    meal_type: 'breakfast',
    food_name: '',
    calories: '',
    protein_g: '',
    carbs_g: '',
    fat_g: '',
  })

  const loadMeals = () => {
    setLoading(true)
    api
      .get('/meals/')
      .then((res) => setMeals(res.data.meals))
      .finally(() => setLoading(false))
  }

  useEffect(loadMeals, [])

  const search = async () => {
    if (!query.trim()) return
    setSearching(true)
    try {
      const res = await api.get('/meals/search', { params: { q: query } })
      setSearchResults(res.data.results)
    } catch (err) {
      setToast({
        message: err.response?.data?.error || 'Food search unavailable',
        kind: 'error',
      })
      setSearchResults([])
    } finally {
      setSearching(false)
    }
  }

  const pickResult = (food) => {
    setForm({
      meal_type: form.meal_type,
      food_name: food.description,
      calories: food.calories || 0,
      protein_g: food.protein_g || 0,
      carbs_g: food.carbs_g || 0,
      fat_g: food.fat_g || 0,
    })
    setSearchResults([])
    setQuery('')
  }

  const submitMeal = async (e) => {
    e.preventDefault()
    try {
      await api.post('/meals/', {
        ...form,
        calories: Number(form.calories),
        protein_g: Number(form.protein_g || 0),
        carbs_g: Number(form.carbs_g || 0),
        fat_g: Number(form.fat_g || 0),
        source: 'manual',
      })

      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#10b981', '#3b82f6'],
      })

      setToast({ message: 'Meal logged successfully!', kind: 'success' })
      setForm({ meal_type: 'breakfast', food_name: '', calories: '', protein_g: '', carbs_g: '', fat_g: '' })
      loadMeals()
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
            <Badge variant="cyan">NUTRITION LOG</Badge>
            <span className="text-xs text-slate-400">USDA Database Integrated</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-white mt-1">
            Meal History Matrix
          </h1>
          <p className="text-slate-300 text-sm mt-1">
            Record manual intake or search USDA verified items.
          </p>
        </div>
        <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hidden sm:block">
          <UtensilsCrossed className="w-8 h-8" />
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Form Card */}
        <Card3D glowColor="cyan" className="md:col-span-1">
          <h2 className="font-display text-lg font-bold text-white flex items-center gap-2 mb-4">
            <PlusCircle className="w-5 h-5 text-cyan-400" /> Log New Meal
          </h2>

          <div className="mb-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              USDA Database Search
            </label>
            <div className="flex gap-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), search())}
                placeholder="e.g. grilled chicken"
                className="flex-1 bg-slate-950/80 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
              <Button3D type="button" onClick={search} variant="secondary" className="px-3 py-1.5 text-xs">
                <Search className="w-3.5 h-3.5" />
              </Button3D>
            </div>
            {searching && <div className="mt-2"><Spinner label="Querying USDA…" /></div>}
            {searchResults.length > 0 && (
              <ul className="mt-2 border border-cyan-500/30 bg-slate-900/95 rounded-xl divide-y divide-slate-800 max-h-48 overflow-y-auto shadow-2xl">
                {searchResults.map((f) => (
                  <li key={f.fdc_id}>
                    <button
                      type="button"
                      onClick={() => pickResult(f)}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-cyan-500/10 transition-colors"
                    >
                      <p className="font-semibold text-white">{f.description}</p>
                      <p className="text-[10px] text-cyan-400">{f.calories} kcal</p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form onSubmit={submitMeal} className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">Meal Type</label>
              <select
                value={form.meal_type}
                onChange={(e) => setForm({ ...form, meal_type: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none capitalize"
              >
                {MEAL_TYPES.map((t) => (
                  <option key={t} value={t} className="bg-slate-900">
                    {t[0].toUpperCase() + t.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase mb-1">Food Item Name</label>
              <input
                required
                placeholder="e.g. Avocado Toast"
                value={form.food_name}
                onChange={(e) => setForm({ ...form, food_name: e.target.value })}
                className="w-full bg-slate-950/80 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Calories (kcal)</label>
                <input
                  required
                  type="number"
                  placeholder="350"
                  value={form.calories}
                  onChange={(e) => setForm({ ...form, calories: e.target.value })}
                  className="w-full bg-slate-950/80 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Protein (g)</label>
                <input
                  type="number"
                  placeholder="25"
                  value={form.protein_g}
                  onChange={(e) => setForm({ ...form, protein_g: e.target.value })}
                  className="w-full bg-slate-950/80 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Carbs (g)</label>
                <input
                  type="number"
                  placeholder="40"
                  value={form.carbs_g}
                  onChange={(e) => setForm({ ...form, carbs_g: e.target.value })}
                  className="w-full bg-slate-950/80 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase mb-1">Fat (g)</label>
                <input
                  type="number"
                  placeholder="12"
                  value={form.fat_g}
                  onChange={(e) => setForm({ ...form, fat_g: e.target.value })}
                  className="w-full bg-slate-950/80 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <Button3D type="submit" className="w-full mt-2" variant="primary">
              <PlusCircle className="w-4 h-4" /> Save Meal Entry
            </Button3D>
          </form>
        </Card3D>

        {/* Meal Logs History Table */}
        <Card className="md:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-400" /> Logged Entries
            </h2>
            <Badge variant="emerald">{meals.length} LOGS</Badge>
          </div>

          {loading ? (
            <Spinner label="Retrieving logs…" />
          ) : meals.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400 border border-dashed border-slate-800 rounded-2xl">
              <UtensilsCrossed className="w-10 h-10 opacity-30 text-emerald-400 mb-2" />
              <p className="text-sm">No meals logged yet. Add your first meal entry above.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-slate-400 border-b border-white/10 uppercase tracking-wider">
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Meal</th>
                    <th className="py-3 px-3">Food Item</th>
                    <th className="py-3 px-3">Calories</th>
                    <th className="py-3 px-3">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {meals.map((m) => (
                    <tr key={m._id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-3 text-slate-300 font-medium">{m.date}</td>
                      <td className="py-3 px-3">
                        <span className="capitalize px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-emerald-300 font-semibold">
                          {m.meal_type}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold text-white">{m.food_name}</td>
                      <td className="py-3 px-3 font-extrabold text-amber-400">{m.calories.toFixed(0)} kcal</td>
                      <td className="py-3 px-3 text-[11px] text-slate-400 capitalize">
                        {m.source ? m.source.replace('_', ' ') : 'Manual'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Toast message={toast?.message} kind={toast?.kind} onClose={() => setToast(null)} />
    </div>
  )
}
