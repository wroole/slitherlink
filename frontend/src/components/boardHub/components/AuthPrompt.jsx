import GuestAuthActions from './GuestAuthActions.jsx'

export default function AuthPrompt({ onOpenLogin, onOpenRegister }) {
    return (
        <div className="rounded-xl border border-gsborder bg-gsbg p-5 text-left">
            <p className="text-sm text-gstext">Sign in to create, save, edit and share your own boards.</p>
            <GuestAuthActions onOpenLogin={onOpenLogin} onOpenRegister={onOpenRegister} />
        </div>
    )
}
