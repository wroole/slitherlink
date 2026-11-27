import { BOARD_THEMES } from '../../boardThemes.js'
import ProfileContent from './components/ProfileContent.jsx'
import ProfileHeader from './components/ProfileHeader.jsx'
import useProfileModal from './hooks/useProfileModal.js'

export default function ProfileModal({
  username,
  currentUsername,
  boardThemes = BOARD_THEMES,
  onProfileUpdated,
  onClose,
  onLogout,
  onToast,
}) {
  const profileState = useProfileModal({
    username,
    currentUsername,
    boardThemes,
    onProfileUpdated,
    onClose,
    onLogout,
    onToast,
  })
  const {
    canGoBack,
    displayName,
    error,
    handleBack,
    handleFriendAction,
    handleLogout,
    isOwner,
    loading,
    profile,
  } = profileState

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#080810f2] px-3 py-4 backdrop-blur-sm">
      <div
        className="flex w-[900px] max-w-[96vw] flex-col overflow-hidden rounded-xl border border-gsborder2 bg-gssurface text-left shadow-[0_24px_48px_rgba(0,0,0,0.45)]"
        style={{ height: 'min(88vh, 760px)' }}
      >
        <ProfileHeader
          avatar={profile?.avatar}
          canGoBack={canGoBack}
          currentUsername={currentUsername}
          displayName={displayName}
          isOwner={isOwner}
          onBack={handleBack}
          onClose={onClose}
          onFriendAction={handleFriendAction}
          onLogout={handleLogout}
          profile={profile}
        />

        <div className="ai-scroll flex-1 overflow-y-auto px-6 py-5">
          {loading ? (
            <p className="py-8 text-center text-gsmuted">Loading profile...</p>
          ) : error ? (
            <p className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</p>
          ) : profile ? (
            <ProfileContent {...profileState} />
          ) : null}
        </div>
      </div>
    </div>
  )
}
