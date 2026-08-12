import { useState } from 'react'

type RegisterProps = {
  onRegister: () => void
}

function Register({ onRegister }: RegisterProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    const response = await fetch(
      'http://localhost:3000/api/auth/register',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          email,
          password
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      setError(data.error || 'Registration failed')
      return
    }

    onRegister()
  }

  return (
    <div className="auth-page">

      <div className="auth-card">

        <div className="auth-logo">
          CampusFlow
        </div>

        <h1>Create account</h1>

        <p>Start organizing your academic life.</p>

        <form onSubmit={handleRegister}>

          <label>Name</label>

          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Email</label>

          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          <button type="submit">
            Create account
          </button>

        </form>

      </div>

    </div>
  )
}

export default Register