import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Flame, Mail, Lock, Loader2, BookOpen } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { loginUser } from '../api'
import './Auth.css'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { user, token } = await loginUser(email, password)
      login(user, token)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page" id="login-page">
      <div className="auth-split-shell">
        <div className="auth-floating-books" aria-hidden="true">
          <BookOpen size={18} className="flow-book flow-book-1" />
          <BookOpen size={20} className="flow-book flow-book-2" />
          <BookOpen size={16} className="flow-book flow-book-3" />
        </div>

        <section className="auth-pane auth-pane-form">
          <div className="auth-pane-top">
            <h1>Welcome Back</h1>
            <p>Continue your learning journey.</p>
          </div>

          <div className="auth-switch">
            <span className="auth-switch-item active">Login</span>
            <Link to="/register" className="auth-switch-item">Signup</Link>
          </div>

          <div className="auth-card animate-scale-in">
            <form onSubmit={handleSubmit} className="auth-form">
              {error && <div className="auth-error">{error}</div>}

              <div className="form-group">
                <label htmlFor="login-email">Email</label>
                <div className="input-with-icon">
                  <Mail size={16} className="input-icon" />
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    autoFocus
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="login-password">Password</label>
                <div className="input-with-icon">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary auth-submit" disabled={loading} id="login-submit">
                {loading ? <Loader2 size={16} className="spin" /> : <Flame size={16} />}
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          </div>
        </section>

        <aside className="auth-pane auth-pane-brand">
          <div className="brand-mark">
            <Flame size={28} />
          </div>
          <h2>LearnLog</h2>
          <p>Track classroom progress, organize lessons, and keep learning focused.</p>
        </aside>
      </div>
    </div>
  )
}
