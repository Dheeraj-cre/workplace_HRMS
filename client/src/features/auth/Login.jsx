
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users,
  ArrowRight,
  Eye,
  EyeOff,
  CalendarCheck,
  Wallet,
  ChartNoAxesCombined,
  ShieldCheck,
} from 'lucide-react'
import { useAuth } from './AuthContext'

const slides = [
  {
    title: 'Onboarding New Talent with Digital HRMS',
    subtitle: 'Everything you need in one easily accessible dashboard.',
    icon: Users,
    label: 'EMPLOYEE MANAGEMENT',
    number: '01',
  },
  {
    title: 'Streamlined Payroll and Time Tracking',
    subtitle: 'Simplify attendance, leave approvals and payroll operations.',
    icon: CalendarCheck,
    label: 'ATTENDANCE & PAYROLL',
    number: '02',
  },
  {
    title: 'Unified Team Management',
    subtitle: 'Manage employee records, performance and organizational goals.',
    icon: ChartNoAxesCombined,
    label: 'TEAM PERFORMANCE',
    number: '03',
  },
]

const Login = () => {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [activeSlide, setActiveSlide] = useState(0)

  const currentSlide = slides[activeSlide]
  const SlideIcon = currentSlide.icon

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await login(email.trim().toLowerCase(), password)

      if (response.user.role === 'EMPLOYEE') {
        navigate('/ess', { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          'Unable to login. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen w-full bg-white lg:grid lg:grid-cols-2">

      {/* LEFT SHOWCASE PANEL */}
      <section className="relative hidden min-h-screen flex-col items-center justify-center overflow-hidden bg-[#EAEAEA] px-8 py-12 lg:flex xl:px-16">

        <div className="absolute -left-28 -top-28 h-80 w-80 rounded-full bg-orange-200/30 blur-3xl" />
        <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-slate-300/50 blur-3xl" />

        <div className="relative z-10 w-full max-w-lg">

          {/* Brand */}
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F25C19] text-white shadow-lg shadow-orange-200">
              <Users size={23} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-[#212121]">
                Workplace HRMS
              </h2>
              <p className="text-xs text-gray-500">
                Human Resource Management System
              </p>
            </div>
          </div>

          {/* Dashboard Illustration */}
          <div className="relative mx-auto flex aspect-[1.12/1] w-full max-w-md items-center justify-center">

            <div className="absolute h-64 w-64 rounded-full border border-orange-300/50" />
            <div className="absolute h-80 w-80 rounded-full border border-gray-300/70" />

            <div className="relative z-10 w-[88%] rounded-2xl border border-white bg-white p-5 shadow-2xl shadow-gray-400/30">

              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400">WORKPLACE HRMS</p>
                  <h3 className="mt-1 text-lg font-bold text-gray-800">
                    HR Dashboard
                  </h3>
                </div>
                <div className="rounded-lg bg-orange-50 p-2 text-[#F25C19]">
                  <ChartNoAxesCombined size={22} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-gray-50 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <Users size={18} className="text-orange-500" />
                    <span className="text-xs text-green-600">+12%</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-800">128</p>
                  <p className="text-xs text-gray-500">Total Employees</p>
                </div>

                <div className="rounded-xl bg-gray-50 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <CalendarCheck size={18} className="text-blue-500" />
                    <span className="text-xs text-green-600">Active</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-800">96%</p>
                  <p className="text-xs text-gray-500">Attendance</p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-gray-100 p-4">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-700">
                    Workforce Overview
                  </p>
                  <span className="text-xs text-gray-400">This month</span>
                </div>

                <div className="flex h-24 items-end justify-around gap-3">
                  {[42, 68, 52, 86, 62, 95, 74].map((height, index) => (
                    <div
                      key={index}
                      style={{ height: `${height}%` }}
                      className={`w-full rounded-t-md ${
                        index === 5 ? 'bg-[#F25C19]' : 'bg-orange-200'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-xl bg-orange-50 p-3">
                <div className="rounded-lg bg-white p-2 text-[#F25C19]">
                  <Wallet size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Payroll Management
                  </p>
                  <p className="text-xs text-gray-500">
                    Simplified monthly payroll
                  </p>
                </div>
              </div>
            </div>

            {/* Floating Status Card */}
            <div className="absolute -right-1 top-12 z-20 rounded-xl border border-gray-100 bg-white p-3 shadow-lg">
              <div className="flex items-center gap-2">
                <ShieldCheck className="text-green-500" size={20} />
                <div>
                  <p className="text-xs font-bold text-gray-800">Secure Access</p>
                  <p className="text-[10px] text-gray-400">Protected platform</p>
                </div>
              </div>
            </div>
          </div>

          {/* Carousel Content */}
          <div className="mt-7 text-center">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold tracking-wider text-[#F25C19]">
              <SlideIcon size={14} />
              {currentSlide.label}
            </div>

            <h2 className="mx-auto max-w-md text-2xl font-bold leading-tight text-[#212121] xl:text-3xl">
              {currentSlide.title}
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-gray-500">
              {currentSlide.subtitle}
            </p>
          </div>

          {/* Carousel Dots */}
          <div className="mt-7 flex items-center justify-center gap-2">
            {slides.map((slide, index) => (
              <button
                key={slide.number}
                type="button"
                aria-label={`Show slide ${index + 1}`}
                aria-pressed={activeSlide === index}
                onClick={() => setActiveSlide(index)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  activeSlide === index
                    ? 'w-9 bg-[#F25C19]'
                    : 'w-2.5 bg-gray-300 hover:bg-gray-400'
                }`}
              />
            ))}
          </div>

        </div>

        <p className="absolute bottom-5 text-xs text-gray-400">
          Workplace HRMS © {new Date().getFullYear()}
        </p>
      </section>

      {/* RIGHT LOGIN PANEL */}
      <section className="flex min-h-screen items-center justify-center bg-white px-5 py-10 sm:px-10 lg:px-12">

        <div className="w-full max-w-[400px]">

          {/* Mobile Brand */}
          <div className="mb-12 flex items-center justify-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F25C19] text-white">
              <Users size={23} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Workplace HRMS
              </h2>
              <p className="text-xs text-gray-500">
                Human Resource Management System
              </p>
            </div>
          </div>

          {/* Heading */}
          <header className="mb-9 text-center">
            <div className="mb-6 flex justify-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#212121] text-white shadow-lg">
                <Users size={28} />
              </div>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-[#212121] sm:text-4xl">
              Welcome Back!
            </h1>

            <p className="mt-3 text-sm text-gray-500">
              Please enter your details to sign in
            </p>
          </header>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-800"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email address"
                className="h-12 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#212121] focus:ring-2 focus:ring-gray-200"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-gray-800"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className="h-12 w-full rounded-lg border border-gray-300 bg-white px-4 pr-12 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#212121] focus:ring-2 focus:ring-gray-200"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-gray-400 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 accent-[#F25C19] focus:ring-[#F25C19]"
                />
                Remember me
              </label>

              <span className="text-xs text-gray-400">
                Secure login
              </span>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#212121] px-5 text-sm font-semibold text-white shadow-md transition hover:bg-[#383838] focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Login'}
              {!loading && <ArrowRight size={18} />}
            </button>

          </form>

          {/* Demo Credentials - Two Lines */}
          <div className="mt-5 text-center text-xs text-gray-500">
            <p>
              Demo ID: <span className="font-semibold text-gray-800">admin@peoplework.com</span>
            </p>
            <p className="mt-1">
              Demo Password: <span className="font-semibold text-gray-800">admin123</span>
            </p>
          </div>

          {/* Footer */}
          <footer className="mt-9 text-center">
            <p className="mx-auto max-w-xs text-xs leading-6 text-gray-400">
              By signing in, you agree to follow your organization's
              access and security policies.
            </p>

            <div className="my-6 border-t border-gray-100" />

            <p className="text-xs text-gray-400">
              © {new Date().getFullYear()} Workplace HRMS. All rights reserved.
            </p>
          </footer>

        </div>
      </section>
    </main>
  )
}

export default Login
