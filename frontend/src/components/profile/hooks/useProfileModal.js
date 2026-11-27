import { useEffect, useRef, useState } from 'react'
import {
  acceptFriendRequest,
  fetchFriends,
  fetchUserProfile,
  removeFriend,
  searchUsers,
  sendFriendRequest,
  updateProfileRole,
  updateUserProfile,
} from '../../../api/profile.js'
import { BOARD_THEMES } from '../../../boardThemes.js'
import { DEFAULT_AVATAR, DEFAULT_BOARD_THEME } from '../constants.js'
import {
  avatarUploadError,
  emptySocialState,
  normalizeSocial,
  sameUser,
} from '../helpers.js'

export default function useProfileModal({
  username,
  currentUsername,
  boardThemes,
  onProfileUpdated,
  onClose,
  onLogout,
  onToast,
}) {
  const [profileUsername, setProfileUsername] = useState(username)
  const [profileHistory, setProfileHistory] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [nickname, setNickname] = useState('')
  const [bio, setBio] = useState('')
  const [avatar, setAvatar] = useState(DEFAULT_AVATAR)
  const [boardTheme, setBoardTheme] = useState(DEFAULT_BOARD_THEME)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [roleSaving, setRoleSaving] = useState(false)
  const [roleError, setRoleError] = useState('')

  const [social, setSocial] = useState(emptySocialState())
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [socialError, setSocialError] = useState('')
  const initializedSocialRef = useRef(false)
  const incomingRequestUsernamesRef = useRef(new Set())

  const isOwner = sameUser(profile?.username, currentUsername)
  const activeThemes = boardThemes.length > 0 ? boardThemes : BOARD_THEMES

  useEffect(() => {
    setProfileUsername(username)
    setProfileHistory([])
  }, [username])

  useEffect(() => {
    loadProfile(profileUsername)
  }, [profileUsername])

  useEffect(() => {
    if (currentUsername) {
      loadSocial()
    }
  }, [currentUsername])

  useEffect(() => {
    if (!currentUsername) {
      return
    }

    const id = setInterval(() => {
      loadSocial()
    }, 15000)

    return () => clearInterval(id)
  }, [currentUsername])

  function fillEditForm(data) {
    if (!sameUser(data.username, currentUsername)) {
      return
    }

    setNickname(data.nickname || data.username || '')
    setBio(data.bio || '')
    setAvatar(data.avatar || DEFAULT_AVATAR)
    setBoardTheme(data.boardTheme || DEFAULT_BOARD_THEME)
  }

  async function loadProfile(name) {
    if (!name) return
    setLoading(true)
    setError('')
    setRoleError('')
    try {
      const data = await fetchUserProfile(name)
      setProfile(data)
      fillEditForm(data)
    } catch (err) {
      setError(err.message || 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  async function loadSocial() {
    if (!currentUsername) return
    try {
      const data = await fetchFriends(currentUsername)
      const normalized = normalizeSocial(data)
      setSocial(normalized)
      notifyIncomingRequests(normalized.incomingRequests || [])
    } catch (err) {
      setSocialError(err.message || 'Failed to load friends')
    }
  }

  async function handleSave(event) {
    event.preventDefault()
    setSaving(true)
    setSaveError('')
    try {
      const updated = await updateUserProfile(currentUsername, { nickname, bio, avatar, boardTheme })
      setProfile(updated)
      setProfileUsername(updated.username)
      onProfileUpdated?.(updated)
      onToast?.({
        title: 'Profile saved',
        message: 'Your profile changes were saved.',
        variant: 'success',
      })
    } catch (err) {
      setSaveError(err.message || 'Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  async function handleRoleChange(targetUsername, nextRole) {
    if (!targetUsername || !nextRole) {
      return
    }

    setRoleSaving(true)
    setRoleError('')
    try {
      const updated = await updateProfileRole(targetUsername, nextRole)
      setProfile(updated)
      setSearchResults((results) =>
        results.map((item) =>
          sameUser(item.username, updated.username)
            ? { ...item, role: updated.role }
            : item
        )
      )
      onToast?.({
        title: nextRole === 'MODERATOR' ? 'Moderator granted' : 'Role updated',
        message: nextRole === 'MODERATOR'
          ? `${updated.username} can now review submitted boards.`
          : `${updated.username} is back to player access.`,
        variant: 'success',
      })
    } catch (err) {
      setRoleError(err.message || 'Failed to update role')
    } finally {
      setRoleSaving(false)
    }
  }

  async function runSearch(query) {
    const value = query.trim()
    if (value.length < 2) {
      setSearchResults([])
      return
    }

    setSearching(true)
    setSocialError('')
    try {
      const results = await searchUsers(value)
      setSearchResults(results)
    } catch (err) {
      setSocialError(err.message || 'User search failed')
    } finally {
      setSearching(false)
    }
  }

  async function handleSearch(event) {
    event.preventDefault()
    await runSearch(searchQuery)
  }

  async function handleFriendAction(targetUsername, status) {
    setSocialError('')
    try {
      let response = null
      if (status === 'PENDING_INCOMING') {
        response = await acceptFriendRequest(currentUsername, targetUsername)
      } else if (status === 'ACCEPTED') {
        response = await removeFriend(currentUsername, targetUsername)
      } else if (status === 'NONE') {
        response = await sendFriendRequest(currentUsername, targetUsername)
      } else {
        return
      }

      setSocial(normalizeSocial(response))

      const nextStatus = response?.friendshipStatus
      if (nextStatus) {
        if (status === 'NONE') {
          onToast?.({
            title: 'Friend request sent',
            message: `Request sent to ${targetUsername}.`,
            variant: 'success',
          })
        } else if (status === 'ACCEPTED') {
          onToast?.({
            title: 'Friend removed',
            message: `${targetUsername} was removed from your friends list.`,
            variant: 'success',
          })
        } else if (status === 'PENDING_INCOMING') {
          onToast?.({
            title: 'Friend added',
            message: `You accepted ${targetUsername}.`,
            variant: 'success',
          })
        }

        setProfile((current) => {
          if (!current || !sameUser(current.username, targetUsername)) {
            return current
          }
          return { ...current, friendshipStatus: nextStatus }
        })
        setSearchResults((results) =>
          results.map((item) =>
            sameUser(item.username, targetUsername)
              ? { ...item, friendshipStatus: nextStatus }
              : item
          )
        )
      }
    } catch (err) {
      setSocialError(err.message || 'Friend action failed')
    }
  }

  function handleAvatarUpload(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const uploadError = avatarUploadError(file)
    if (uploadError) {
      setSaveError(uploadError)
      return
    }

    const reader = new FileReader()
    reader.onload = () => setAvatar(String(reader.result))
    reader.onerror = () => setSaveError('Could not read avatar image')
    reader.readAsDataURL(file)
  }

  function notifyIncomingRequests(incomingRequests) {
    const nextUsernames = new Set(incomingRequests.map((request) => request.username).filter(Boolean))

    if (!initializedSocialRef.current) {
      initializedSocialRef.current = true
      incomingRequestUsernamesRef.current = nextUsernames
      return
    }

    const previousUsernames = incomingRequestUsernamesRef.current
    const newRequests = incomingRequests.filter((request) => !previousUsernames.has(request.username))

    incomingRequestUsernamesRef.current = nextUsernames

    if (!newRequests.length) {
      return
    }

    const names = newRequests.map((request) => request.nickname || request.username).join(', ')
    onToast?.({
      title: newRequests.length > 1 ? 'New friend requests' : 'New friend request',
      message: `${names} sent you a request.`,
      variant: 'success',
    })
  }

  function handleLogout() {
    onLogout()
    onClose()
  }

  function openProfile(name) {
    if (!name || sameUser(name, profileUsername)) return
    setProfileHistory((history) => [...history, profileUsername])
    setProfileUsername(name)
  }

  function handleBack() {
    setProfileHistory((history) => {
      const previous = history[history.length - 1] || username
      setProfileUsername(previous)
      return history.slice(0, -1)
    })
  }

  return {
    activeThemes,
    avatar,
    bio,
    boardTheme,
    canGoBack: profileHistory.length > 0 || !sameUser(profileUsername, username),
    displayName: profile?.nickname || profile?.username || profileUsername,
    handleAvatarUpload,
    handleBack,
    handleFriendAction,
    handleLogout,
    handleRoleChange,
    handleSave,
    handleSearch,
    isOwner,
    loading,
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
    stats: profile?.stats || {},
    error,
  }
}
