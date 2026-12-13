
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users } from 'lucide-react'
import { useAuth } from './AuthContext'

const Login = () => {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await login(email.trim().toLowerCase(), password)

      // Redirect according to the logged-in user's role
      if (response.user.role === 'EMPLOYEE') {
        navigate('/ess', { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }
    } catch (error) {
      setError(
        error.response?.data?.message || 'Unable to login. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">
        <div className="flex justify-center mb-5">
          <div className="bg-blue-600 p-3 rounded-xl text-white">
            <Users size={30} />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-center">PeopleWork</h1>
        <p className="text-center text-gray-500 mt-2 mb-8">
          Human Resource Management System
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="email" className="block mb-2 font-medium">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            className="w-full border rounded-lg p-3 mb-5 outline-blue-500"
          />

          <label htmlFor="password" className="block mb-2 font-medium">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            className="w-full border rounded-lg p-3 mb-5 outline-blue-500"
          />

          {error && (
            <p role="alert" className="text-red-600 text-sm mb-4">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-xs text-center text-gray-400 mt-6">
          Secure HRMS Application
        </p>
      </div>
    </div>
  )
}

export default Login
