import { formatDate } from '../helpers.js'
import Avatar from './Avatar.jsx'
import SectionTitle from './SectionTitle.jsx'

export default function ProfileAboutSection({ profile, displayName, handleRoleChange, roleError, roleSaving }) {
  const isModerator = profile.role === 'MODERATOR'

  return (
    <section className="rounded-lg border border-gsborder bg-gsbg p-4">
      <SectionTitle title="About" />
      <div className="mt-4 flex items-start gap-4">
        <Avatar value={profile.avatar} name={displayName} large />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-mono text-lg font-bold text-gstext">{displayName}</p>
            {profile.role ? (
              <span className="rounded-full border border-gsaccent/25 bg-gsaccent/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-gsaccent">
                {profile.role}
              </span>
            ) : null}
          </div>
          <p className="text-xs text-gsmuted">@{profile.username}</p>
          {profile.email && <p className="mt-1 text-xs text-gsmuted">{profile.email}</p>}
          <p className="mt-3 whitespace-pre-wrap text-sm text-gstext">
            {profile.bio || 'No bio yet.'}
          </p>
          <p className="mt-3 text-xs text-gsmuted">Member since {formatDate(profile.createdAt)}</p>

          {profile.canManageRole ? (
            <div className="mt-2">
              <div className="mt-2">
                <button
                  type="button"
                  onClick={() => handleRoleChange(profile.username, isModerator ? 'PLAYER' : 'MODERATOR')}
                  disabled={roleSaving}
                  className="rounded-md bg-gradient-to-r from-gsaccent to-gsaccent2 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {roleSaving ? 'Saving...' : isModerator ? 'Remove moderator' : 'Make moderator'}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
