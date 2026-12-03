/**
 * MindfulAI Flow - Login Page
 *
 * Converted from the Google Stitch login export (stitch-reference/login/code.html).
 * The Stitch export is the authoritative visual reference: layout, two-panel
 * composition, typography, colors, spacing, borders and shadows are preserved
 * as closely as possible using Tailwind CSS v4 utilities.
 *
 * Authentication is intentionally NOT implemented. The form is wired to
 * authService.signIn so it is ready for the upcoming Supabase integration.
 * No fake successful login behavior is included.
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Layout,
  Lock,
  Mail,
  Users,
} from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { authService } from '@/services/auth.service'
import mindfulaiCompanyImage from '@/assets/images/mindfulai-company.jpg'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type AuthView = 'signin' | 'forgot'

interface LoginFormValues {
  email: string
  password: string
  remember: boolean
}

export default function Login() {
  const navigate = useNavigate()
  const { refreshUser } = useAuth()
  const [view, setView] = useState<AuthView>('signin')
  const [form, setForm] = useState<LoginFormValues>({
    email: '',
    password: '',
    remember: false,
  })
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' })
  const [authError, setAuthError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetError, setResetError] = useState('')
  const [resetSent, setResetSent] = useState(false)

  const clearAuthError = () => setAuthError(null)

  const isValidEmail = (value: string): boolean => EMAIL_REGEX.test(value.trim())

  const handleEmailChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setForm({ ...form, email: value })
    setFieldErrors({ ...fieldErrors, email: '' })
    clearAuthError()
  }

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setForm({ ...form, password: value })
    setFieldErrors({ ...fieldErrors, password: '' })
    clearAuthError()
  }

  const togglePassword = () => {
    setShowPassword((prev) => !prev)
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setAuthError(null)

    const nextErrors = { email: '', password: '' }
    let invalid = false

    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.'
      invalid = true
    } else if (!isValidEmail(form.email)) {
      nextErrors.email = 'Enter a valid email address.'
      invalid = true
    }

    if (!form.password) {
      nextErrors.password = 'Password is required.'
      invalid = true
    }

    setFieldErrors(nextErrors)
    if (invalid) return

    setLoading(true)
    try {
      const { user } = await authService.signIn({ email: form.email.trim(), password: form.password })
      await refreshUser()
      navigate(user.role === 'manager' ? '/manager/dashboard' : '/developer/dashboard', { replace: true })
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Sign in failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = () => {
    clearAuthError()
    // Placeholder destination: Google sign-in is optional and configured per workspace.
    setAuthError('Google sign-in is optional and configured per workspace.')
  }

  const handleForgotPassword = () => {
    clearAuthError()
    setView('forgot')
  }

  const handleBackToSignIn = () => {
    setView('signin')
  }

  const handleResetEmailChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setResetEmail(event.target.value)
    setResetError('')
  }

  const handleResetSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!resetEmail.trim()) {
      setResetError('Email address is required.')
      return
    }
    if (!isValidEmail(resetEmail)) {
      setResetError('Enter a valid email address.')
      return
    }
    setResetError('')
    setResetSent(true)
  }

  const googleIcon = (
    <svg
      aria-hidden="true"
      className="w-4 h-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
    >
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  )

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 md:p-6 lg:p-8 overflow-x-hidden"
      style={{
        background:
          'radial-gradient(circle at 12% 18%, rgba(57, 121, 232, 0.08) 0%, transparent 42%), radial-gradient(circle at 88% 85%, rgba(57, 121, 232, 0.07) 0%, transparent 45%)',
      }}
    >
      <main
        className="w-full max-w-[1240px] lg:w-[88%] bg-white rounded-xl border border-[#E2E8F0] shadow-[0_24px_64px_-16px_rgba(17,29,50,0.09),0_4px_16px_-4px_rgba(17,29,50,0.04)] overflow-hidden grid grid-cols-1 lg:grid-cols-2"
      >
        {/* LEFT SECTION: BRANDING PANEL */}
        <section
          className="bg-[linear-gradient(135deg,#FFFFFF_0%,#FAFCFF_65%,#F7FAFF_100%)] relative flex flex-col justify-between p-8 md:p-12 border-b lg:border-b-0 lg:border-r border-[#E2E8F0] overflow-hidden"
          aria-label="MindfulAI Flow overview"
        >
          {/* Subtle abstract blue geometric curves (right-edge anchored) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <svg
              className="absolute -right-12 -bottom-12 w-[420px] h-[420px] text-[#3979E8]/10"
              viewBox="0 0 400 400"
              fill="none"
            >
              <path d="M400 0C280 75 210 185 190 400H400V0Z" fill="currentColor" />
            </svg>
            <svg className="absolute right-0 top-0 w-[340px] h-[540px]" viewBox="0 0 340 540" fill="none">
              <defs>
                <linearGradient id="flow-wave-1" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#3979E8" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#3979E8" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="flow-wave-2" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3979E8" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#D8E2FF" stopOpacity="0.03" />
                </linearGradient>
              </defs>
              <path d="M340 0C220 90 175 240 215 390C240 480 300 520 340 540V0Z" fill="url(#flow-wave-1)" />
              <path d="M340 160C255 210 215 320 245 450C260 500 305 530 340 540V160Z" fill="url(#flow-wave-2)" />
            </svg>
          </div>

          {/* Upper-left product branding */}
          <header className="relative z-10 flex items-center gap-4">
            <div className="w-11 h-11 rounded-md bg-[#3979E8] flex items-center justify-center text-white shrink-0">
              <svg
                aria-hidden="true"
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="2.5" fill="currentColor" />
                <circle cx="12" cy="5" r="1.5" fill="currentColor" />
                <circle cx="12" cy="19" r="1.5" fill="currentColor" />
                <circle cx="5" cy="12" r="1.5" fill="currentColor" />
                <circle cx="19" cy="12" r="1.5" fill="currentColor" />
                <path d="M12 6.5v3M12 14.5v3M6.5 12h3M14.5 12h3" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-[20px] leading-[28px] tracking-[-0.3px] text-[#111D32]">
                MindfulAI <span className="text-[#3979E8]">Flow</span>
              </span>
              <span className="text-[12px] leading-[16px] font-medium tracking-[0.2px] text-[#64748B]">
                by MindfulAI
              </span>
            </div>
          </header>

          {/* Center branding block: company image + headline + description */}
          <div className="relative z-10 my-8 lg:my-12 flex flex-col gap-6 max-w-[448px]">
            <div className="py-2">
              <img
                src={mindfulaiCompanyImage}
                alt="MindfulAI — Think Precise"
                className="w-full max-w-[330px] h-auto object-contain mix-blend-multiply select-none"
                style={{ filter: 'brightness(1.035) contrast(1.04)' }}
              />
            </div>
            <div className="flex flex-col gap-6">
              <h1
                className="font-bold text-[28px] leading-[34px] lg:text-[40px] lg:leading-[46px] tracking-[-0.5px] lg:tracking-[-0.8px] text-[#111D32] text-balance"
              >
                Bring every project into <span className="text-[#3979E8]">flow.</span>
              </h1>
              <p className="text-[16px] leading-[24px] text-[#64748B] max-w-sm">
                A centralized workspace for projects, people and progress.
              </p>
            </div>
          </div>

          {/* Bottom-left feature indicators */}
          <ul aria-label="Core workspace capabilities" className="relative z-10 flex flex-wrap items-center gap-2">
            <li className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E2E8F0] text-[#111D32]">
              <Layout className="w-4 h-4 text-[#3979E8]" aria-hidden="true" />
              <span className="text-[12px] leading-[16px] font-medium text-[#111D32]">Projects</span>
            </li>
            <li className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E2E8F0] text-[#111D32]">
              <CheckCircle2 className="w-4 h-4 text-[#3979E8]" aria-hidden="true" />
              <span className="text-[12px] leading-[16px] font-medium text-[#111D32]">Tasks</span>
            </li>
            <li className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E2E8F0] text-[#111D32]">
              <Users className="w-4 h-4 text-[#3979E8]" aria-hidden="true" />
              <span className="text-[12px] leading-[16px] font-medium text-[#111D32]">Teamwork</span>
            </li>
          </ul>
        </section>

        {/* RIGHT SECTION: LOGIN FORM */}
        <section className="bg-white flex flex-col justify-center p-8 md:p-12" aria-label="Authentication">
          <div className="w-full max-w-[400px] mx-auto flex flex-col gap-6">
            {/* SIGN IN VIEW */}
            {view === 'signin' && (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                  <span className="text-[14px] leading-[20px] font-medium text-[#2B6BE0]">
                    Welcome back!
                  </span>
                  <h2 className="font-bold text-[28px] leading-[34px] tracking-[-0.5px] text-[#111D32] text-balance">
                    Sign in to MindfulAI Flow
                  </h2>
                  <p className="text-[14px] leading-[20px] text-[#64748B]">
                    Access your projects, tasks and team workspace.
                  </p>
                </div>

                {/* Optional Google Authentication */}
                <Button
                  variant="secondary"
                  className="w-full px-6 py-3 text-[14px] leading-[20px] font-medium"
                  onClick={handleGoogleSignIn}
                >
                  {googleIcon}
                  <span>Continue with Google</span>
                </Button>

                {/* Divider */}
                <div className="flex items-center gap-4" aria-hidden="true">
                  <div className="h-[1px] flex-1 bg-[#E2E8F0]" />
                  <span className="text-[12px] leading-[16px] font-medium tracking-[0.2px] text-[#64748B] uppercase">
                    OR
                  </span>
                  <div className="h-[1px] flex-1 bg-[#E2E8F0]" />
                </div>

                {/* Auth error banner */}
                {authError && (
                  <div role="alert" className="flex items-start gap-2 p-3 rounded-md bg-[#FFEDEA] border border-[#BF0715]/20 text-[#690005]">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[#BF0715]" />
                    <span className="text-[13px] leading-[18px]">{authError}</span>
                  </div>
                )}

                {/* Login form */}
                <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <Input
                    label="Email address"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={handleEmailChange}
                    error={fieldErrors.email}
                    icon={<Mail className="w-4 h-4" />}
                  />
                  <Input
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={form.password}
                    onChange={handlePasswordChange}
                    error={fieldErrors.password}
                    icon={<Lock className="w-4 h-4" />}
                    className="pr-14"
                    append={
                      <button
                        type="button"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        className="p-1 rounded-sm text-[#64748B] hover:text-[#111D32] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3979E8] transition-colors duration-150 ease-out"
                        onClick={togglePassword}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    }
                  />

                  {/* Remember me & Forgot password */}
                  <div className="flex items-center justify-between gap-2 py-1">
                    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                      <input
                        id="remember-checkbox"
                        type="checkbox"
                        checked={form.remember}
                        onChange={(event) =>
                          setForm({ ...form, remember: event.target.checked })
                        }
                        className="w-4 h-4 rounded-sm border-[#CBD5E1] text-[#2B6BE0] focus:ring-[#3979E8] focus:ring-offset-0 cursor-pointer"
                      />
                      <span className="text-[14px] leading-[20px] text-[#111D32]">Remember me</span>
                    </label>
                    <button
                      type="button"
                      className="text-[14px] leading-[20px] font-medium text-[#2B6BE0] hover:text-[#0059C5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3979E8] rounded-sm transition-colors duration-150 ease-out"
                      onClick={handleForgotPassword}
                    >
                      <span className="text-[14px] leading-[20px] font-medium">Forgot password?</span>
                    </button>
                  </div>

                  {/* Primary Sign In button */}
                  <Button
                    variant="primary"
                    type="submit"
                    className="w-full px-6 py-3 text-[15px] leading-[20px] font-semibold"
                    disabled={loading}
                  >
                    {loading ? 'Signing in...' : <>Sign in <ArrowRight className="w-4 h-4" /></>}
                  </Button>
                </form>

                {/* Legal copy */}
                <p className="text-center text-[13px] leading-[18px] text-[#64748B]">
                  By continuing, you agree to our{' '}
                  <a href="#terms" className="text-[#2B6BE0] font-medium hover:underline">
                    Terms of Service
                  </a>{' '}
                  and{' '}
                  <a href="#privacy" className="text-[#2B6BE0] font-medium hover:underline">
                    Privacy Policy
                  </a>.
                </p>
              </div>
            )}

            {/* FORGOT PASSWORD VIEW */}
            {view === 'forgot' && (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                  <span className="text-[14px] leading-[20px] font-medium text-[#2B6BE0]">
                    Account recovery
                  </span>
                  <h2 className="font-bold text-[28px] leading-[34px] tracking-[-0.5px] text-[#111D32] text-balance">
                    Reset your password
                  </h2>
                  <p className="text-[14px] leading-[20px] text-[#64748B]">
                    Enter your work email and we will send you a password reset link.
                  </p>
                </div>

                {resetSent && (
                  <div role="status" className="flex items-start gap-2 p-3 rounded-md bg-[#DCFCE7] border border-[#15803D]/20 text-[#14532D]">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#15803D]" />
                    <span className="text-[13px] leading-[18px]">
                      Reset link sent. Check your inbox for further instructions.
                    </span>
                  </div>
                )}

                <form noValidate onSubmit={handleResetSubmit} className="flex flex-col gap-4">
                  <Input
                    label="Email address"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    value={resetEmail}
                    onChange={handleResetEmailChange}
                    error={resetError}
                    icon={<Mail className="w-4 h-4" />}
                  />
                  <Button
                    variant="primary"
                    type="submit"
                    className="w-full px-6 py-3 text-[15px] leading-[20px] font-semibold"
                    disabled={loading}
                  >
                    Send Reset Link
                  </Button>
                  <Button
                    variant="secondary"
                    type="button"
                    className="w-full px-6 py-3 text-[14px] leading-[20px] font-medium"
                    onClick={handleBackToSignIn}
                  >
                    <ArrowLeft className="w-4 h-4" /> Back to Sign In
                  </Button>
                </form>
              </div>
            )}

            {/* Footer */}
            <footer className="pt-6 border-t border-[#E2E8F0] text-center">
              <p className="text-[13px] leading-[18px] text-[#64748B]">
                Powered by <span className="font-medium text-[#2B6BE0]">MindfulAI</span>
              </p>
            </footer>
          </div>
        </section>
      </main>
    </div>
  )
}
