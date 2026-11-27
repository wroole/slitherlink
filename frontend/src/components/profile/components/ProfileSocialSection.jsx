import SectionTitle from './SectionTitle.jsx'
import UserList from './UserList.jsx'

export default function ProfileSocialSection({
  handleFriendAction,
  handleSearch,
  openProfile,
  searchQuery,
  searchResults,
  searching,
  setSearchQuery,
  social,
  socialError,
}) {
  return (
    <section className="rounded-lg border border-gsborder bg-gsbg p-4">
      <SectionTitle title="Users & Friends" />
      {socialError && (
        <p className="mt-3 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{socialError}</p>
      )}

      <form onSubmit={handleSearch} className="mt-4 flex gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search by nickname"
          className="min-w-0 flex-1 rounded-lg border border-gsborder2 bg-gssurface px-3 py-2 text-sm text-gstext outline-none focus:border-gsaccent"
        />
        <button
          type="submit"
          disabled={searching}
          className="rounded-lg bg-gsaccent px-3 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {searching ? '...' : 'Search'}
        </button>
      </form>

      <UserList
        title="Results"
        users={searchResults}
        empty="Search users by nickname."
        onView={openProfile}
        onFriendAction={handleFriendAction}
      />

      <UserList
        title="Friends"
        users={social.friends || []}
        empty="No friends yet."
        onView={openProfile}
        onFriendAction={handleFriendAction}
      />

      <UserList
        title="Pending"
        users={[...(social.incomingRequests || []), ...(social.outgoingRequests || [])]}
        empty="No pending requests."
        onView={openProfile}
        onFriendAction={handleFriendAction}
      />
    </section>
  )
}
