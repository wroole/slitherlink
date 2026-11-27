export default function AchievementGrid({ achievements }) {
  if (!achievements.length) {
    return <p className="mt-4 text-sm text-gsmuted">No achievements unlocked yet.</p>
  }

  return (
    <div className="mt-4 grid gap-2 sm:grid-cols-2">
      {achievements.map((achievement) => (
        <div
          key={achievement.code}
          title={achievement.description}
          className="rounded-lg border border-gsborder2 bg-gssurface p-3"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gsaccent/30 bg-gsaccent/10 font-mono text-xs font-bold text-gsaccent">
              {achievement.icon}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-gstext">{achievement.name}</span>
              <span className="block text-[11px] uppercase tracking-[0.14em] text-gsmuted">{achievement.type}</span>
              <span className="mt-1 block text-xs text-gsmuted">{achievement.description}</span>
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
