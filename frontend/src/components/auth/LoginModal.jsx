import AuthCloseButton from './components/AuthCloseButton.jsx'
import AuthModalFrame from './components/AuthModalFrame.jsx'
import AuthSwitchPrompt from './components/AuthSwitchPrompt.jsx'
import useLoginModal from './hooks/useLoginModal.js'

export default function LoginModal({ onClose, onSuccess, onRegister }) {
  const {
    canSubmit,
    error,
    handleSubmit,
    loading,
    password,
    setPassword,
    setUsername,
    username,
  } = useLoginModal({ onSuccess })

  return (
    <AuthModalFrame>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-mono text-xl font-bold tracking-[0.18em] text-gstext">LOGIN</h2>
          <p className="mt-1 text-xs text-gsmuted">Sign in to your account to continue.</p>
        </div>
        <AuthCloseButton ariaLabel="Close login" onClick={onClose} />
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <input
          type="text"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          autoComplete="username"
          placeholder="Username"
          className="w-full rounded-lg border border-gsborder2 bg-gsbg px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent"
          required
        />

        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          placeholder="Password"
          className="w-full rounded-lg border border-gsborder2 bg-gsbg px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent"
          required
        />

        {error && (
          <p className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="w-full rounded-lg bg-gradient-to-r from-gsaccent to-gsaccent2 px-4 py-2 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Signing in...' : 'Login'}
        </button>

        <AuthSwitchPrompt
          actionLabel="Register"
          onAction={onRegister}
          prefix="Don't have an account?"
        />
      </form>
    </AuthModalFrame>
  )
}
