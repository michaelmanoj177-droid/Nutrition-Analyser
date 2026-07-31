import React, { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'
import { Card, Spinner, Button3D, Badge } from '../components/ui'
import Card3D from '../components/Card3D'
import Nutrient3DSphere from '../components/Nutrient3DSphere'
import { Flame, Zap, Activity, Dumbbell, Camera, Barcode, TrendingUp } from 'lucide-react'

const MACRO_COLORS = ['#10b981', '#f59e0b', '#06b6d4']

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-panel p-3 rounded-xl border border-emerald-500/30 shadow-2xl text-xs">
        <p className="font-semibold text-emerald-300 mb-1">{label}</p>
        {payload.map((entry, index) => (
          <p key={`item-${index}`} className="flex items-center gap-2 text-slate-200">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: entry.color || entry.fill }}
            />
            <span>{entry.name}:</span>
            <span className="font-bold text-white">{entry.value}</span>
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api
      .get('/dashboard/')
      .then((res) => setData(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner label="Initializing 3D Dashboard Matrix…" />

  if (data && !data.profile_complete) {
    return (
      <Card3D className="text-center py-12 max-w-xl mx-auto">
        <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto mb-4 text-emerald-400">
          <Dumbbell className="w-8 h-8" />
        </div>
        <h2 className="font-display text-2xl font-bold text-white mb-2">
          Setup Your Biological Targets
        </h2>
        <p className="text-slate-400 mb-6 text-sm">
          We need your age, height, weight, and goals to generate your personalized 3D macro algorithms.
        </p>
        <Button3D onClick={() => navigate('/profile')}>
          Complete Profile Now
        </Button3D>
      </Card3D>
    )
  }

  const { today, daily_calorie_target, macro_targets, weekly } = data
  const remaining = Math.max(daily_calorie_target - today.calories, 0)
  const progressPct = Math.min(Math.round((today.calories / daily_calorie_target) * 100), 100)

  const macroPieData = macro_targets
    ? [
        { name: 'Protein (g)', value: Math.round(today.protein_g || 0) },
        { name: 'Carbs (g)', value: Math.round(today.carbs_g || 0) },
        { name: 'Fat (g)', value: Math.round(today.fat_g || 0) },
      ]
    : []

  return (
    <div className="space-y-8">
      {/* Header Banner & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-panel-glow p-6 rounded-3xl">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="emerald">ACTIVE MATRIX</Badge>
            <span className="text-xs text-slate-400">Real-Time Daily Tracking</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-white mt-2">
            Daily Nutrition Hub
          </h1>
          <p className="text-slate-300 text-sm mt-1">
            Target Target: <span className="text-emerald-400 font-bold">{daily_calorie_target} kcal</span> • Progress: <span className="text-amber-400 font-bold">{progressPct}%</span>
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Button3D onClick={() => navigate('/upload-food')} variant="primary">
            <Camera className="w-4 h-4" /> Scan Food
          </Button3D>
          <Button3D onClick={() => navigate('/barcode')} variant="amber">
            <Barcode className="w-4 h-4" /> Scan Barcode
          </Button3D>
        </div>
      </div>

      {/* 3D Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Calories Today */}
        <Card3D glowColor="emerald">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Calories Today</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Flame className="w-5 h-5" />
            </div>
          </div>
          <p className="font-display text-4xl font-extrabold text-white mt-3">
            {today.calories.toFixed(0)}
          </p>
          <div className="mt-3 w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400 mt-2 text-right">Target: {daily_calorie_target} kcal</p>
        </Card3D>

        {/* Calories Remaining */}
        <Card3D glowColor="amber">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Remaining</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Zap className="w-5 h-5" />
            </div>
          </div>
          <p className="font-display text-4xl font-extrabold text-amber-400 mt-3">
            {remaining.toFixed(0)}
          </p>
          <p className="text-xs text-slate-400 mt-2">kcal energy buffer remaining</p>
        </Card3D>

        {/* Protein Today */}
        <Card3D glowColor="cyan">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Protein</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <p className="font-display text-4xl font-extrabold text-cyan-300 mt-3">
            {today.protein_g.toFixed(0)}<span className="text-xl font-normal text-slate-400">g</span>
          </p>
          <p className="text-xs text-slate-400 mt-2">
            Target: {macro_targets ? macro_targets.protein_g : '--'}g
          </p>
        </Card3D>

        {/* Carbs & Fat */}
        <Card3D glowColor="purple">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Carbs & Fat</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-4 mt-3">
            <div>
              <span className="text-2xl font-bold text-amber-300">{today.carbs_g.toFixed(0)}g</span>
              <span className="block text-[10px] text-slate-400 uppercase">Carbs</span>
            </div>
            <div className="border-l border-slate-700 h-8" />
            <div>
              <span className="text-2xl font-bold text-emerald-300">{today.fat_g.toFixed(0)}g</span>
              <span className="block text-[10px] text-slate-400 uppercase">Fat</span>
            </div>
          </div>
        </Card3D>
      </div>

      {/* Main 3D Canvas Visualizer & Macro Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 3D Macro Sphere interactive visualizer */}
        <Card3D glowColor="emerald" className="lg:col-span-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display text-lg font-bold text-white">3D Macro Nucleus</h3>
              <Badge variant="emerald">LIVE THREE.JS</Badge>
            </div>
            <p className="text-xs text-slate-400">Interactive orbital macro visualizer</p>
          </div>

          <Nutrient3DSphere
            protein={Math.round(today.protein_g)}
            carbs={Math.round(today.carbs_g)}
            fat={Math.round(today.fat_g)}
            totalCalories={Math.round(today.calories)}
          />

          <div className="text-center text-[11px] text-slate-500 mt-2">
            Orbiting nodes reflect your macro breakdown
          </div>
        </Card3D>

        {/* Weekly Calories Bar Chart */}
        <Card className="lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-lg font-bold text-white">Weekly Calorie Consumption</h3>
              <p className="text-xs text-slate-400">Daily intake against your target</p>
            </div>
            <Badge variant="cyan">7 DAYS</Badge>
          </div>

          <div className="w-full h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly}>
                <defs>
                  <linearGradient id="emeraldBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.4} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  tickFormatter={(d) => d.slice(5)}
                />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="calories" fill="url(#emeraldBar)" radius={[8, 8, 0, 0]} name="Calories" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Macro Split & Weekly Trend Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Macro Pie Split */}
        <Card>
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-display text-lg font-bold text-white">Macro Ratio</h3>
            <Badge variant="amber">SPLIT</Badge>
          </div>
          <div className="w-full h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={macroPieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {macroPieData.map((_, i) => (
                    <Cell key={i} fill={MACRO_COLORS[i % MACRO_COLORS.length]} stroke="rgba(0,0,0,0.4)" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(val) => <span className="text-xs text-slate-300">{val}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Weekly Macro Lines Trend */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-display text-lg font-bold text-white">Macro Distribution Trend</h3>
            <Badge variant="cyan">GRAMS</Badge>
          </div>
          <div className="w-full h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#94a3b8' }}
                  tickFormatter={(d) => d.slice(5)}
                />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="protein_g" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} name="Protein (g)" />
                <Line type="monotone" dataKey="carbs_g" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4 }} name="Carbs (g)" />
                <Line type="monotone" dataKey="fat_g" stroke="#06b6d4" strokeWidth={3} dot={{ r: 4 }} name="Fat (g)" />
                <Legend formatter={(val) => <span className="text-xs text-slate-300">{val}</span>} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  )
}
