import React, { useState } from 'react'
import api from '../services/api'
import { Card, Spinner, Toast, Button3D, Badge } from '../components/ui'
import Card3D from '../components/Card3D'
import confetti from 'canvas-confetti'
import { FileText, Download, CheckCircle, Sparkles, BarChart2, ShieldCheck } from 'lucide-react'

export default function Reports() {
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)
  const [lastGenerated, setLastGenerated] = useState(null)

  const downloadReport = async () => {
    setLoading(true)
    try {
      const res = await api.get('/reports/weekly/', { responseType: 'blob' })

      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const today = new Date().toISOString().slice(0, 10)
      const filename = `nutrition_report_${today}.pdf`

      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)

      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#10b981', '#f59e0b', '#3b82f6'],
      })

      setLastGenerated(new Date().toLocaleString())
      setToast({ message: 'Weekly PDF report exported successfully!', kind: 'success' })
    } catch (err) {
      let message = 'Could not generate report'
      if (err.response?.data instanceof Blob) {
        try {
          const text = await err.response.data.text()
          message = JSON.parse(text).error || message
        } catch {
          /* fall through */
        }
      }
      setToast({ message, kind: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="glass-panel-glow p-6 rounded-3xl flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="purple">ANALYTICS ENGINE</Badge>
            <span className="text-xs text-slate-400">Automated PDF Synthesis</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-white mt-1">
            Weekly 3D Report Generator
          </h1>
          <p className="text-slate-300 text-sm mt-1">
            Export a high-resolution PDF breakdown of your weekly macros and target analytics.
          </p>
        </div>
        <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400 hidden sm:block">
          <FileText className="w-8 h-8" />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Export Action Card */}
        <Card3D glowColor="purple">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Download className="w-5 h-5 text-purple-400" /> Export PDF Summary
            </h2>
            <Badge variant="emerald">READY</Badge>
          </div>

          <p className="text-slate-300 text-xs leading-relaxed mb-6">
            Generates a high-tech PDF covering your 7-day intake history: daily calorie/macro tables, target deviation charts, bodyweight milestones, and rule-based AI recommendations.
          </p>

          <Button3D
            onClick={downloadReport}
            disabled={loading}
            className="w-full"
            variant="amber"
          >
            {loading ? (
              <Spinner label="Generating PDF document…" />
            ) : (
              <>
                <Download className="w-4 h-4" /> Download Weekly PDF Report
              </>
            )}
          </Button3D>

          {lastGenerated && (
            <div className="mt-4 p-3 rounded-xl bg-slate-900/80 border border-purple-500/30 text-xs text-purple-300 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Last generated: {lastGenerated}</span>
            </div>
          )}
        </Card3D>

        {/* Report Overview Card */}
        <Card3D glowColor="emerald">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-emerald-400" /> Report Specification
            </h3>
            <Badge variant="cyan">7-DAY SCOPE</Badge>
          </div>

          <ul className="space-y-3 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Day-by-day calories, protein, carbs, and fat breakdown for the previous week.</span>
            </li>
            <li className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Visual Bar chart comparing actual daily calories against target goals.</span>
            </li>
            <li className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Body weight trend metrics and milestone updates over time.</span>
            </li>
            <li className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Automated rule-based recommendations tailored to your goals.</span>
            </li>
          </ul>

          <div className="mt-6 pt-4 border-t border-white/10 text-[11px] text-slate-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Meals logged on active days are automatically indexed into your report.</span>
          </div>
        </Card3D>
      </div>

      <Toast message={toast?.message} kind={toast?.kind} onClose={() => setToast(null)} />
    </div>
  )
}
