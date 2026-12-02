import React, { useState } from 'react'
import { Mail, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { Button, Input } from '../../design-system'
import { ForgotPasswordModal } from './ForgotPasswordModal'
import { EmployeeRegisterForm } from './EmployeeRegisterForm'
import { TrainerApplyForm } from './TrainerApplyForm'

export function LoginPage() {
  const { login, register, applyTrainer } = useAuth()
  const [mode, setMode] = useState('login') // 'login' | 'register' | 'trainer-apply'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)
  const [forgotModalOpen, setForgotModalOpen] = useState(false)

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setError(null)
    setSuccessMessage(null)
  }

  const handleLoginSubmit = async (e) => {
    e?.preventDefault()
    if (!email || !password) return

    setError(null)
    setSuccessMessage(null)
    setLoading(true)
    try {
      await login(email, password)
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify credentials.')
    } finally {
      setLoading(false)
    }
  }

  const handleEmployeeRegister = async (payload) => {
    setError(null)
    setSuccessMessage(null)
    setLoading(true)
    try {
      await register(payload)
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your details.')
    } finally {
      setLoading(false)
    }
  }

  const handleTrainerApply = async (payload) => {
    setError(null)
    setSuccessMessage(null)
    setLoading(true)
    try {
      await applyTrainer(payload)
      setSuccessMessage('Application submitted successfully! Your application is pending Admin review.')
    } catch (err) {
      setError(err.message || 'Failed to submit trainer application.')
    } finally {
      setLoading(false)
    }
  }

  const handleQuickLogin = (roleEmail, rolePassword) => {
    setEmail(roleEmail)
    setPassword(rolePassword)
    setError(null)
    setLoading(true)
    login(roleEmail, rolePassword).catch((err) => {
      setError(err.message)
      setLoading(false)
    })
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div
        className={`sm:mx-auto sm:w-full text-center ${
          mode === 'trainer-apply' ? 'sm:max-w-xl' : 'sm:max-w-md'
        }`}
      >
        <div className="inline-flex h-11 w-11 rounded-xl bg-blue-600 text-white items-center justify-center font-bold text-lg shadow-2xs">
          C
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
          {mode === 'login'
            ? 'Sign in to Capacita'
            : mode === 'register'
            ? 'Register as Employee'
            : 'Trainer Application'}
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          {mode === 'trainer-apply'
            ? 'Apply to join Capacita as an instructor. Applications require Admin approval.'
            : 'Digital Capacity Building & Learning Management Portal'}
        </p>
      </div>

      <div
        className={`mt-6 sm:mx-auto sm:w-full ${
          mode === 'trainer-apply' ? 'sm:max-w-xl' : 'sm:max-w-md'
        }`}
      >
        <div className="bg-white py-7 px-6 shadow-xs border border-slate-200 rounded-2xl sm:px-8">
          {mode !== 'trainer-apply' && (
            <div className="flex rounded-lg bg-slate-100 p-1 mb-6 text-xs font-semibold">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`flex-1 py-2 text-center rounded-md transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`flex-1 py-2 text-center rounded-md transition-all cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Register as Employee
              </button>
            </div>
          )}

          {error && (
            <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <span className="font-semibold shrink-0">Notice:</span>
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
              {successMessage}
            </div>
          )}

          {mode === 'login' && (
            <>
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <Input
                  label="Work Email Address"
                  type="email"
                  required
                  placeholder="name@organization.com"
                  leftIcon={Mail}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Password <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setForgotModalOpen(true)}
                      className="text-xs text-blue-600 hover:text-blue-700 font-medium cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-9.5 text-sm bg-white text-slate-900 border border-slate-300 rounded-lg pl-3.5 pr-10 py-2 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full mt-2"
                  loading={loading}
                  rightIcon={ArrowRight}
                >
                  Sign In
                </Button>
              </form>

              <div className="mt-5 pt-4 border-t border-slate-100 text-center">
                <p className="text-xs text-slate-500">
                  Want to teach or lead training programs?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('trainer-apply')}
                    className="font-semibold text-blue-600 hover:text-blue-700 underline underline-offset-2 cursor-pointer"
                  >
                    Join as a Trainer
                  </button>
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider text-center mb-2.5">
                  Quick Access
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('admin@capacita.org', 'AdminPassword123!')}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors text-center cursor-pointer"
                  >
                    Admin Persona
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('trainer@capacita.org', 'TrainerPassword123!')}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors text-center cursor-pointer"
                  >
                    Trainer Persona
                  </button>
                </div>
              </div>
            </>
          )}

          {mode === 'register' && (
            <EmployeeRegisterForm
              onRegister={handleEmployeeRegister}
              loading={loading}
              onError={setError}
            />
          )}

          {mode === 'trainer-apply' && (
            <TrainerApplyForm
              onApply={handleTrainerApply}
              onBack={() => switchMode('login')}
              loading={loading}
              onError={setError}
            />
          )}
        </div>
      </div>

      <ForgotPasswordModal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
      />
    </div>
  )
}
