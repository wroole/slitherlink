import { useMemo, useState } from 'react'
import { login } from '../../../api/auth.js'

export default function useLoginModal({ onSuccess }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const canSubmit = useMemo(() => {
    return username.trim() && password && !loading
  }, [username, password, loading])

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSubmit) return

    setError('')
    setLoading(true)
    try {
      const data = await login({
        username: username.trim(),
        password,
      })
      onSuccess(data.username)
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return {
    canSubmit,
    error,
    handleSubmit,
    loading,
    password,
    setPassword,
    setUsername,
    username,
  }
}
