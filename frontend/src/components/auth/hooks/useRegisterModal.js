import { useMemo, useState } from 'react'
import { registerUser } from '../../../api/auth.js'

export default function useRegisterModal({ onSuccess }) {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const canSubmit = useMemo(() => {
    return username.trim() && email.trim() && password && confirmPassword && !loading
  }, [username, email, password, confirmPassword, loading])

  async function handleSubmit(event) {
    event.preventDefault()
    if (!canSubmit) return
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setError('')
    setLoading(true)
    try {
      const data = await registerUser({
        username: username.trim(),
        email: email.trim(),
        password,
        confirmPassword,
      })
      onSuccess(data.username)
    } catch (err) {
      setError(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return {
    canSubmit,
    confirmPassword,
    email,
    error,
    handleSubmit,
    loading,
    password,
    setConfirmPassword,
    setEmail,
    setPassword,
    setUsername,
    username,
  }
}
