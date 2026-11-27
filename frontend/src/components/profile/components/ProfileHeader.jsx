import Avatar from './Avatar.jsx'
import FriendButton from './FriendButton.jsx'

export default function ProfileHeader({
  avatar,
  canGoBack,
  currentUsername,
  displayName,
  isOwner,
  onBack,
  onClose,
  onFriendAction,
  onLogout,
  profile,
}) {
  return (
    <div className="z-10 flex shrink-0 items-start justify-between gap-4 border-b border-gsborder bg-gssurface px-6 py-5">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar value={avatar} name={displayName} />
        <div className="min-w-0">
          <h2 className="truncate font-mono text-xl font-bold tracking-[0.14em] text-gstext">PROFILE</h2>
          <p className="truncate text-sm text-gsmuted">{displayName}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {canGoBack && (
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-gsborder2 bg-gssurface2 px-3 py-2 text-xs font-semibold text-gstext transition hover:border-gsaccent hover:text-gsaccent"
          >
            Back
          </button>
        )}
        {profile && !isOwner && currentUsername && (
          <FriendButton
            status={profile.friendshipStatus}
            onClick={() => onFriendAction(profile.username, profile.friendshipStatus)}
          />
        )}
        {isOwner && (
          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
          >
            Logout
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-full text-xl leading-none text-gstext transition hover:bg-gssurface2 hover:text-gsaccent"
          aria-label="Close profile"
        >
          x
        </button>
      </div>
    </div>
  )
}
