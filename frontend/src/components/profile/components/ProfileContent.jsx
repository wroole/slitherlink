import AchievementGrid from './AchievementGrid.jsx'
import GameHistory from './GameHistory.jsx'
import ProfileAboutSection from './ProfileAboutSection.jsx'
import ProfileEditForm from './ProfileEditForm.jsx'
import ProfileSocialSection from './ProfileSocialSection.jsx'
import SectionTitle from './SectionTitle.jsx'
import StatsGrid from './StatsGrid.jsx'

export default function ProfileContent({
  activeThemes,
  avatar,
  bio,
  boardTheme,
  displayName,
  handleAvatarUpload,
  handleFriendAction,
  handleRoleChange,
  handleSave,
  handleSearch,
  isOwner,
  nickname,
  openProfile,
  profile,
  roleError,
  roleSaving,
  saveError,
  saving,
  searchQuery,
  searchResults,
  searching,
  setAvatar,
  setBio,
  setBoardTheme,
  setNickname,
  setSearchQuery,
  social,
  socialError,
  stats,
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-5">
        <ProfileAboutSection
          displayName={displayName}
          handleRoleChange={handleRoleChange}
          profile={profile}
          roleError={roleError}
          roleSaving={roleSaving}
        />

        {isOwner && (
          <ProfileEditForm
            activeThemes={activeThemes}
            avatar={avatar}
            bio={bio}
            boardTheme={boardTheme}
            handleAvatarUpload={handleAvatarUpload}
            handleSave={handleSave}
            nickname={nickname}
            saveError={saveError}
            saving={saving}
            setAvatar={setAvatar}
            setBio={setBio}
            setBoardTheme={setBoardTheme}
            setNickname={setNickname}
          />
        )}

        <section className="rounded-lg border border-gsborder bg-gsbg p-4">
          <SectionTitle title="Achievements" />
          <AchievementGrid achievements={profile.achievements || []} />
        </section>

        <section className="rounded-lg border border-gsborder bg-gsbg p-4">
          <SectionTitle title="Game History" />
          <GameHistory games={profile.games || []} />
        </section>
      </div>

      <div className="space-y-5">
        <section className="rounded-lg border border-gsborder bg-gsbg p-4">
          <SectionTitle title="Statistics" />
          <StatsGrid stats={stats} />
        </section>

        {isOwner && (
          <ProfileSocialSection
            handleFriendAction={handleFriendAction}
            handleSearch={handleSearch}
            openProfile={openProfile}
            searchQuery={searchQuery}
            searchResults={searchResults}
            searching={searching}
            setSearchQuery={setSearchQuery}
            social={social}
            socialError={socialError}
          />
        )}
      </div>
    </div>
  )
}
