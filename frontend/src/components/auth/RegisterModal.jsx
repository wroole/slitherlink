import AuthCloseButton from './components/AuthCloseButton.jsx'
import AuthModalFrame from './components/AuthModalFrame.jsx'
import AuthSwitchPrompt from './components/AuthSwitchPrompt.jsx'
import useRegisterModal from './hooks/useRegisterModal.js'

export default function RegisterModal({ onClose, onSuccess, onLogin }) {
  const {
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
  } = useRegisterModal({ onSuccess })

  return (
    <AuthModalFrame>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-mono text-xl font-bold tracking-[0.18em] text-gstext">CREATE ACCOUNT</h2>
        </div>
        <AuthCloseButton ariaLabel="Close registration" onClick={onClose} />
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <input
          type="text"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          maxLength={24}
          autoComplete="username"
          placeholder="Username (letters, digits, _)"
          className="w-full rounded-lg border border-gsborder2 bg-gsbg px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent"
          required
        />

        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          maxLength={120}
          autoComplete="email"
          placeholder="Email"
          className="w-full rounded-lg border border-gsborder2 bg-gsbg px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent"
          required
        />

        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          placeholder="Password"
          className="w-full rounded-lg border border-gsborder2 bg-gsbg px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent"
          required
        />

        <input
          type="password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          autoComplete="new-password"
          placeholder="Confirm password"
          className="w-full rounded-lg border border-gsborder2 bg-gsbg px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent"
          required
        />

        <p className="text-[11px] text-gsmuted">Use 8+ chars with upper, lower, and number.</p>

        {error && (
          <p className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full rounded-lg bg-gradient-to-r from-gsaccent to-gsaccent2 px-4 py-2 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Creating...' : 'Register'}
        </button>

        <AuthSwitchPrompt
          actionLabel="Login"
          onAction={onLogin}
          prefix="Already have an account?"
        />
      </form>
    </AuthModalFrame>
  )
}
