import Avatar from './Avatar.jsx'
import FriendButton from './FriendButton.jsx'

export default function UserList({ title, users, empty, onView, onFriendAction }) {
  return (
    <div className="mt-5">
      <p className="text-[11px] uppercase tracking-[0.16em] text-gsmuted">{title}</p>
      <div className="mt-2 space-y-2">
        {!users.length && <p className="rounded-lg border border-gsborder2 bg-gssurface px-3 py-2 text-xs text-gsmuted">{empty}</p>}
        {users.map((user) => (
          <div key={`${title}-${user.username}`} className="flex items-center gap-2 rounded-lg border border-gsborder2 bg-gssurface px-3 py-2">
            <Avatar value={user.avatar} name={user.nickname || user.username} />
            <button
              type="button"
              onClick={() => onView(user.username)}
              className="min-w-0 flex-1 text-left"
            >
              <span className="flex items-center gap-2">
                <span className="block truncate text-sm font-semibold text-gstext">{user.nickname || user.username}</span>
                {user.role ? (
                  <span className="rounded-full border border-gsaccent/25 bg-gsaccent/10 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-gsaccent">
                    {user.role}
                  </span>
                ) : null}
              </span>
              <span className="block truncate text-xs text-gsmuted">@{user.username}</span>
            </button>
            <FriendButton
              status={user.friendshipStatus}
              compact
              onClick={() => onFriendAction(user.username, user.friendshipStatus)}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
