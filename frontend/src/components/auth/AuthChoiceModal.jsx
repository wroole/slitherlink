import AuthModalFrame from './components/AuthModalFrame.jsx'

export default function AuthChoiceModal({ onRegister, onLogin, onGuest }) {
  return (
    <AuthModalFrame textAlignClass="text-center">
      <h2 className="font-mono text-2xl font-bold tracking-[0.18em] text-gstext">SLITHERLINK</h2>
      <p className="mt-3 text-sm text-gsmuted">Welcome to the puzzle game. Choose how you'd like to play:</p>

      <div className="mt-8 space-y-3">
        <button
          onClick={onRegister}
          className="w-full rounded-lg bg-gradient-to-r from-gsaccent to-gsaccent2 px-4 py-3 font-semibold text-white transition hover:opacity-90"
        >
          Create Account
        </button>

        <button
          onClick={onLogin}
          className="w-full rounded-lg border border-gsborder2 bg-gssurface2 px-4 py-3 font-semibold text-gstext transition hover:border-gsaccent hover:bg-gssurface"
        >
          Login
        </button>

        <button
          onClick={onGuest}
          className="w-full rounded-lg border border-gsborder2 bg-gsbg px-4 py-3 font-semibold text-gsmuted transition hover:border-gsaccent hover:text-gstext"
        >
          Play as Guest
        </button>
      </div>

      <p className="mt-6 text-xs text-gsmuted">
        Your game progress will be tracked and displayed in your profile (if registered).
      </p>
    </AuthModalFrame>
  )
}
