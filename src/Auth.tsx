
import { useState, type FormEvent } from 'react'
import './Auth.css'

type AuthProps = {
  onLogin: (name: string) => void
}

function Auth({ onLogin }: AuthProps) {
  const [isSignup, setIsSignup] = useState(false)
  const [isForgot, setIsForgot] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const strengthScore = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length

  const strength =
    !password ? '' :
    strengthScore <= 2 ? 'Weak' :
    strengthScore <= 3 ? 'Medium' : 'Strong'

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()

    if (!email.trim()) {
      alert('Please enter your email')
      return
    }

    if (isForgot) {
      alert('Demo only: Password reset is not connected to a real email service.')
      setIsForgot(false)
      return
    }

    if (!password.trim()) {
      alert('Please enter your password')
      return
    }

    if (isSignup && !name.trim()) {
      alert('Please enter your name')
      return
    }

    if (password.length < 4) {
      alert('Password must have at least 4 characters')
      return
    }

    if (isSignup && password !== confirmPassword) {
      alert('Password and Confirm Password do not match!')
      return
    }

    const userName = isSignup ? name : email.split('@')[0]

    if (rememberMe) {
      localStorage.setItem('kanban-demo-user', userName)
    } else {
      localStorage.removeItem('kanban-demo-user')
    }

    onLogin(userName)
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>KANBAN</h1>

        <p>
          {isForgot
            ? 'Reset your password'
            : isSignup
              ? 'Create your account'
              : 'Welcome back!'}
        </p>

        {isSignup && !isForgot && (
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={e => setName(e.target.value)}
            required
          />
        )}

        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        {!isForgot && (
          <>
            <div className="password-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>

            {isSignup && password && (
              <div className="strength-container">
                <div className="strength-heading">
                  Password Strength
                  <span className={`strength-${strength.toLowerCase()}`}>
                    {strength}
                  </span>
                </div>

                <div className="strength-bars">
                  {[1, 2, 3, 4, 5].map(bar => (
                    <div
                      key={bar}
                      className={`strength-bar ${
                        bar <= strengthScore
                          ? `bar-${strength.toLowerCase()}`
                          : ''
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}

            {isSignup && (
              <div className="password-wrapper">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  {showConfirmPassword ? '🙈' : '👁️'}
                </button>
              </div>
            )}
          </>
        )}

        {!isSignup && !isForgot && (
          <div className="remember-row">
            <label>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
              />
              Remember Me
            </label>

            <span
              className="auth-switch"
              onClick={() => setIsForgot(true)}
            >
              Forgot Password?
            </span>
          </div>
        )}

        <button type="submit">
          {isForgot
            ? 'Reset Password'
            : isSignup
              ? 'Create Account'
              : 'Login'}
        </button>

        <p>
          {isForgot ? (
            <span
              className="auth-switch"
              onClick={() => setIsForgot(false)}
            >
              Back to Login
            </span>
          ) : (
            <>
              {isSignup
                ? 'Already have an account?'
                : "Don't have an account?"}

              <span
                onClick={() => setIsSignup(!isSignup)}
                className="auth-switch"
              >
                {isSignup ? ' Login' : ' Sign Up'}
              </span>
            </>
          )}
        </p>
      </form>
    </div>
  )
}

export default Auth
