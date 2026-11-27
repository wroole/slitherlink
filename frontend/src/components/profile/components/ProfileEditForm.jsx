import { AVATAR_PRESETS } from '../constants.js'
import SectionTitle from './SectionTitle.jsx'
import ThemeOption from './ThemeOption.jsx'

export default function ProfileEditForm({
  activeThemes,
  avatar,
  bio,
  boardTheme,
  handleAvatarUpload,
  handleSave,
  nickname,
  saveError,
  saving,
  setAvatar,
  setBio,
  setBoardTheme,
  setNickname,
}) {
  return (
    <form onSubmit={handleSave} className="rounded-lg border border-gsborder bg-gsbg p-4">
      <SectionTitle title="Edit Profile" />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-[11px] uppercase tracking-[0.16em] text-gsmuted">Nickname</span>
          <input
            type="text"
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            maxLength={32}
            className="mt-1 w-full rounded-lg border border-gsborder2 bg-gssurface px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent"
          />
        </label>
        <label className="block">
          <span className="text-[11px] uppercase tracking-[0.16em] text-gsmuted">Upload avatar</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleAvatarUpload}
            className="mt-1 w-full rounded-lg border border-gsborder2 bg-gssurface px-3 py-2 text-xs text-gsmuted file:mr-3 file:rounded-md file:border-0 file:bg-gsaccent file:px-3 file:py-1 file:text-xs file:font-semibold file:text-white"
          />
        </label>
      </div>

      <label className="mt-3 block">
        <span className="text-[11px] uppercase tracking-[0.16em] text-gsmuted">Bio</span>
        <textarea
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          maxLength={500}
          rows={3}
          className="mt-1 w-full resize-none rounded-lg border border-gsborder2 bg-gssurface px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent"
        />
      </label>

      <div className="mt-4">
        <p className="text-[11px] uppercase tracking-[0.16em] text-gsmuted">Preset avatars</p>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {AVATAR_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => setAvatar(preset.value)}
              className={`rounded-lg border px-3 py-2 text-left transition ${
                avatar === preset.value ? 'border-gsaccent bg-gsaccent/10' : 'border-gsborder2 bg-gssurface hover:border-gsaccent'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="h-7 w-7 rounded-full" style={{ background: preset.gradient }} />
                <span className="text-xs font-semibold text-gstext">{preset.label}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <p className="text-[11px] uppercase tracking-[0.16em] text-gsmuted">Board theme</p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {activeThemes.map((theme) => (
            <ThemeOption
              key={theme.id}
              theme={theme}
              active={boardTheme === theme.id}
              onClick={() => setBoardTheme(theme.id)}
            />
          ))}
        </div>
      </div>

      {saveError && (
        <p className="mt-3 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{saveError}</p>
      )}
      <button
        type="submit"
        disabled={saving}
        className="mt-4 w-full rounded-lg bg-gradient-to-r from-gsaccent to-gsaccent2 px-4 py-2 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? 'Saving...' : 'Save profile'}
      </button>
    </form>
  )
}
