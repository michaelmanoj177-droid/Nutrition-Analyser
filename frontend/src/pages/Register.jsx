import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAuth } from '../context/AuthContext'
import Card3D from '../components/Card3D'
import Background3D from '../components/Background3D'
import { Button3D, Spinner } from '../components/ui'
import { Sparkles, User, Mail, Lock, UserPlus } from 'lucide-react'

export default function Register() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm()

  const onSubmit = async (data) => {
    setServerError('')
    setSubmitting(true)
    try {
      await registerUser(data.name, data.email, data.password)
      navigate('/profile')
    } catch (err) {
      setServerError(err.response?.data?.error || 'Registration failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#080d19] flex items-center justify-center px-4 relative overflow-hidden font-sans">
      <Background3D />

      <Card3D glowColor="amber" className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-400 to-emerald-300 p-[1px] shadow-[0_0_20px_rgba(245,158,11,0.5)] mx-auto mb-3">
            <div className="w-full h-full bg-[#090e1a] rounded-[15px] flex items-center justify-center">
              <Sparkles className="w-7 h-7 text-amber-400 animate-pulse" />
            </div>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-white">
            Create Account
          </h1>
          <p className="text-xs text-slate-400 mt-1">Start tracking your 3D biometric target matrix</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-amber-400" /> Full Name
            </label>
            <input
              {...register('name', { required: 'Name is required' })}
              className="w-full bg-slate-950/80 border border-slate-700 focus:border-amber-400 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
              placeholder="Manoj Kumar"
            />
            {errors.name && <p className="text-xs text-rose-400 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-amber-400" /> Email Address
            </label>
            <input
              type="email"
              {...register('email', { required: 'Email is required' })}
              className="w-full bg-slate-950/80 border border-slate-700 focus:border-amber-400 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
              placeholder="you@example.com"
            />
            {errors.email && <p className="text-xs text-rose-400 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-400" /> Password
            </label>
            <input
              type="password"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'At least 6 characters' },
              })}
              className="w-full bg-slate-950/80 border border-slate-700 focus:border-amber-400 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="text-xs text-rose-400 mt-1">{errors.password.message}</p>
            )}
          </div>

          {serverError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {serverError}
            </div>
          )}

          <Button3D type="submit" disabled={submitting} className="w-full mt-2" variant="amber">
            {submitting ? <Spinner label="Creating Profile…" /> : <><UserPlus className="w-4 h-4" /> Create Account</>}
          </Button3D>
        </form>

        <p className="text-xs text-slate-400 text-center mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-amber-400 font-bold hover:underline">
            Log in
          </Link>
        </p>
      </Card3D>
    </div>
  )
}
