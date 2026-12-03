import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { apiRequest, saveAuthToken } from './api'

const Login = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [isSignup, setIsSignup] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      const result = await apiRequest(`/auth/${isSignup ? 'signup' : 'login'}`, {
        method: 'POST',
        body: JSON.stringify({
          ...(isSignup ? { name } : {}),
          email,
          password,
        }),
      })
      saveAuthToken(result.token)
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main className="mx-auto mt-16 max-w-sm rounded border bg-white p-6">
      <h1 className="mb-4 text-2xl font-bold">
        AquaGrid {isSignup ? 'sign up' : 'login'}
      </h1>
      <form onSubmit={submit} className="grid gap-3">
        {isSignup && (
          <label>
            Name
            <input
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1 w-full rounded border p-2"
            />
          </label>
        )}
        <label>
          Email
          <input
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded border p-2"
          />
        </label>
        <label>
          Password
          <input
            required
            minLength={isSignup ? 8 : 1}
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-1 w-full rounded border p-2"
          />
        </label>
        <button className="rounded bg-cyan-800 p-2 text-white">
          {isSignup ? 'Create account' : 'Continue'}
        </button>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      </form>
      <p className="mt-4 text-sm text-slate-600">
        {isSignup ? 'Already registered?' : 'Need an account?'}{' '}
        <button
          type="button"
          className="text-cyan-800 underline"
          onClick={() => {
            setIsSignup((current) => !current)
            setError('')
          }}
        >
          {isSignup ? 'Log in' : 'Sign up'}
        </button>
      </p>
    </main>
  )
}

export default Login