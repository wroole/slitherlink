import { useEffect, useRef, useState } from 'react'
import { checkAiHealth } from '../../api/ai.js'
import { fetchAuthSession, logoutUser } from '../../api/auth.js'
import {
    createBoardTemplate,
    deleteBoardTemplate,
    fetchApprovedBoards,
    fetchMyBoards,
    fetchReviewBoards,
    fetchSharedBoards,
    reviewBoardTemplate,
    submitBoardTemplate,
    updateBoardTemplate,
} from '../../api/boards.js'
import { fetchComments, postComment } from '../../api/comment.js'
import { fetchGameState, startNewGame } from '../../api/game.js'
import { fetchBoardThemes, fetchUserProfile } from '../../api/profile.js'
import { fetchAverageRating } from '../../api/rating.js'
import { fetchScores } from '../../api/score.js'
import { BOARD_THEMES, findBoardTheme } from '../../boardThemes.js'
import { toNumber } from '../../utils.js'
import {
    AUTH_USER_STORAGE_KEY,
    BOARD_THEME_STORAGE_KEY,
    DEFAULT_BOARD_THEME,
    DEFAULT_PLAYER,
    PLAYER_STORAGE_KEY,
    WIN_DISMISSED_STORAGE_KEY,
} from '../constants.js'
import { contentWidth, safeList, sameUser, storeOrRemove, storedValue } from '../helpers.js'

function emptyBoardLibrary() {
    return {
        mine: [],
        shared: [],
        approved: [],
        review: [],
    }
}

function canModerateBoards(role) {
    return role === 'MODERATOR' || role === 'OWNER'
}

export default function useAppController() {
    const TOAST_EXIT_MS = 280
    const storedPlayer = storedValue(PLAYER_STORAGE_KEY)
    const storedAuthUser = storedValue(AUTH_USER_STORAGE_KEY)

    const [game, setGame] = useState(null)
    const [loading, setLoading] = useState(true)
    const [startingGame, setStartingGame] = useState(false)
    const [boardRenderKey, setBoardRenderKey] = useState(0)
    const [error, setError] = useState(null)

    const [playerName, setPlayerName] = useState(storedPlayer)
    const [authUser, setAuthUser] = useState(storedAuthUser)
    const [userRole, setUserRole] = useState('PLAYER')
    const [showAuthChoice, setShowAuthChoice] = useState(!storedPlayer)
    const [showBoardHub, setShowBoardHub] = useState(false)

    const [winDismissed, setWinDismissed] = useState(
        sessionStorage.getItem(WIN_DISMISSED_STORAGE_KEY) === '1'
    )
    const [chatOpen, setChatOpen] = useState(false)
    const [chatAvailable, setChatAvailable] = useState(false)
    const [chatSessionKey, setChatSessionKey] = useState(0)
    const [showRegisterModal, setShowRegisterModal] = useState(false)
    const [showLoginModal, setShowLoginModal] = useState(false)
    const [showProfileModal, setShowProfileModal] = useState(false)
    const [boardThemes, setBoardThemes] = useState(BOARD_THEMES)
    const [boardThemeId, setBoardThemeId] = useState(storedValue(BOARD_THEME_STORAGE_KEY) || DEFAULT_BOARD_THEME)
    const [toasts, setToasts] = useState([])

    const [totalSec, setTotalSec] = useState(0)
    const [commentInput, setCommentInput] = useState('')

    const [liveScores, setLiveScores] = useState(null)
    const [liveComments, setLiveComments] = useState(null)
    const [liveRating, setLiveRating] = useState(null)
    const [boardLibrary, setBoardLibrary] = useState(emptyBoardLibrary())
    const [boardLibraryLoading, setBoardLibraryLoading] = useState(false)
    const [justUpdated, setJustUpdated] = useState(false)
    const toastIdRef = useRef(0)
    const toastTimersRef = useRef(new Map())

    useEffect(() => {
        syncAuthSession()
        loadGame()
        checkAiHealth().then(setChatAvailable)
        loadBoardThemes()
    }, [])

    useEffect(() => () => {
        for (const timers of toastTimersRef.current.values()) {
            if (timers.auto) {
                clearTimeout(timers.auto)
            }
            if (timers.exit) {
                clearTimeout(timers.exit)
            }
        }
        toastTimersRef.current.clear()
    }, [])

    function dismissToast(id) {
        const timers = toastTimersRef.current.get(id)
        if (timers?.exit) {
            return
        }
        if (timers?.auto) {
            clearTimeout(timers.auto)
        }

        setToasts((current) =>
            current.map((toast) => (toast.id === id ? { ...toast, closing: true } : toast))
        )

        const exitTimeoutId = setTimeout(() => {
            toastTimersRef.current.delete(id)
            setToasts((current) => current.filter((toast) => toast.id !== id))
        }, TOAST_EXIT_MS)

        toastTimersRef.current.set(id, { auto: null, exit: exitTimeoutId })
    }

    function pushToast({ title, message, variant = 'error', duration = 4200 }) {
        const id = `toast-${++toastIdRef.current}`
        const toast = { id, title, message, variant, duration, closing: false }

        setToasts((current) => [...current.slice(-2), toast])

        const timeoutId = setTimeout(() => {
            dismissToast(id)
        }, duration)

        toastTimersRef.current.set(id, { auto: timeoutId, exit: null })
    }

    function applyProfile(profile) {
        if (profile?.boardTheme) {
            setBoardThemeId(profile.boardTheme)
            localStorage.setItem(BOARD_THEME_STORAGE_KEY, profile.boardTheme)
        }
        if (profile?.role) {
            setUserRole(profile.role)
        }
    }

    async function loadBoardThemes() {
        try {
            const themes = await fetchBoardThemes()
            if (Array.isArray(themes) && themes.length > 0) {
                setBoardThemes(themes)
            }
        } catch (err) {
            console.error('Board themes fetch failed:', err)
            pushToast({
                title: 'Theme sync failed',
                message: 'Using standard board themes for now.',
                variant: 'warning',
            })
        }
    }

    async function hydrateProfile(username) {
        if (!username) return
        try {
            const profile = await fetchUserProfile(username)
            applyProfile(profile)
        } catch (err) {
            console.error('Profile hydration failed:', err)
        }
    }

    function applyLoggedInUser(username, profile) {
        setAuthUser(username)
        setPlayerName(username)
        setShowAuthChoice(false)
        applyProfile(profile)
    }

    function clearLoggedInUser() {
        setAuthUser('')
        setPlayerName('')
        setUserRole('PLAYER')
        setBoardLibrary(emptyBoardLibrary())
        setShowAuthChoice(true)
        setBoardThemeId(DEFAULT_BOARD_THEME)
    }

    async function syncAuthSession() {
        try {
            const data = await fetchAuthSession()
            if (data.ok && data.username) {
                applyLoggedInUser(data.username, data.profile)
                if (!data.profile) {
                    hydrateProfile(data.username)
                }
            } else if (storedAuthUser) {
                clearLoggedInUser()
            }
        } catch (err) {
            console.error('Auth session check failed:', err)
        }
    }

    async function loadGame() {
        try {
            setLoading(true)
            const data = await fetchGameState()
            setGame(data)
            setBoardRenderKey((value) => value + 1)
            setLiveScores(safeList(data.scores))
            setLiveComments(safeList(data.comments))
            setLiveRating(toNumber(data.avgRating, 0))
            setTotalSec(toNumber(data.elapsed, 0))
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (!game || game.solved) return
        const id = setInterval(() => setTotalSec((seconds) => seconds + 1), 1000)
        return () => clearInterval(id)
    }, [game?.solved])

    useEffect(() => {
        if (!game) return

        async function poll() {
            try {
                await refreshSocial()
            } catch {
            }
        }

        poll()
        const id = setInterval(poll, 10_000)
        return () => clearInterval(id)
    }, [game?.scoreKey])

    useEffect(() => {
        storeOrRemove(PLAYER_STORAGE_KEY, playerName)
    }, [playerName])

    useEffect(() => {
        storeOrRemove(AUTH_USER_STORAGE_KEY, authUser)
    }, [authUser])

    async function handleNameConfirm({ name, difficulty }) {
        setPlayerName(name)
        await handleNewGame({ name, difficulty })
        setShowBoardHub(false)
    }

    function finishAuth(username) {
        applyLoggedInUser(username)
        setShowRegisterModal(false)
        setShowBoardHub(false)
        setShowLoginModal(false)
        hydrateProfile(username)
    }

    function handleRegisterSuccess(username) {
        finishAuth(username)
        pushToast({
            title: 'Account created',
            message: `Welcome, ${username}. Your account is ready.`,
            variant: 'success',
        })
    }

    function handleLoginSuccess(username) {
        finishAuth(username)
        pushToast({
            title: 'Logged in',
            message: `Welcome back, ${username}.`,
            variant: 'success',
        })
    }

    function handleGuestPlay() {
        setPlayerName(DEFAULT_PLAYER)
        setAuthUser('')
        setUserRole('PLAYER')
        setShowAuthChoice(false)
    }

    function handleLogout() {
        logoutUser().catch((err) => {
            console.error('Logout failed:', err)
            pushToast({
                title: 'Logout issue',
                message: err.message || 'Could not finish logout cleanly.',
                variant: 'warning',
            })
        })
        localStorage.removeItem(PLAYER_STORAGE_KEY)
        localStorage.removeItem(BOARD_THEME_STORAGE_KEY)
        clearLoggedInUser()
        setShowProfileModal(false)
    }

    async function handleNewGame({ name, difficulty, boardId } = {}) {
        sessionStorage.removeItem(WIN_DISMISSED_STORAGE_KEY)
        setWinDismissed(false)
        setStartingGame(true)
        try {
            const data = await startNewGame({
                player: name || playerName,
                difficulty: difficulty || 'EASY',
                boardId,
            })
            setGame(data)
            setLiveScores(safeList(data.scores))
            setLiveComments(safeList(data.comments))
            setLiveRating(toNumber(data.avgRating, 0))
            setTotalSec(toNumber(data.elapsed, 0))
            setChatSessionKey((value) => value + 1)
        } catch (err) {
            throw err
        } finally {
            setStartingGame(false)
        }
    }

    async function handleTemplateStart({ name, publicId }) {
        const nextName = (name || activePlayer).trim()
        if (!nextName) {
            throw new Error('Player name is required')
        }

        setPlayerName(nextName)
        await handleNewGame({ name: nextName, boardId: publicId })
        setShowBoardHub(false)
    }

    function handleMove(updatedState) {
        setGame(updatedState)
        if (updatedState?.scores) {
            setLiveScores(safeList(updatedState.scores))
        }
        if (updatedState?.comments) {
            setLiveComments(safeList(updatedState.comments))
        }
        if (updatedState?.avgRating !== undefined) {
            setLiveRating(toNumber(updatedState.avgRating, 0))
        }
        if (updatedState?.scoreJustSaved && updatedState?.topScoreRank > 0) {
            pushToast({
                title: 'Top 10 reached',
                message: `Your score of ${updatedState.lastScorePoints} reached #${updatedState.topScoreRank}.`,
                variant: 'success',
                duration: 5000,
            })
        }
        if (updatedState?.boardJustUnlocked) {
            pushToast({
                title: 'Board unlocked',
                message: 'You solved your own board. Public visibility and review are now available.',
                variant: 'success',
                duration: 5200,
            })
        }
    }

    function handleMoveError(err) {
        pushToast({
            title: 'Move failed',
            message: err.message || 'That edge could not be updated.',
            variant: 'warning',
            duration: 3200,
        })
    }

    function handleKeepLooking() {
        sessionStorage.setItem(WIN_DISMISSED_STORAGE_KEY, '1')
        setWinDismissed(true)
    }

    async function handleSendComment(event) {
        event.preventDefault()
        const comment = commentInput.trim()
        if (!comment) return
        try {
            await postComment({ comment, player: activePlayer })
            setCommentInput('')
            try {
                await refreshSocial()
            } catch (refreshError) {
                console.error('Comment refresh error:', refreshError)
            }
            pushToast({
                title: 'Comment posted',
                message: 'Your comment is now visible to other players.',
                variant: 'success',
            })
        } catch (err) {
            console.error('Comment error:', err)
            pushToast({
                title: 'Comment not sent',
                message: err.message || 'Try again in a moment.',
            })
        }
    }

    async function loadBoardHubData() {
        setBoardLibraryLoading(true)
        try {
            const approvedPromise = fetchApprovedBoards()
            const minePromise = authUser ? fetchMyBoards(authUser) : Promise.resolve([])
            const sharedPromise = authUser ? fetchSharedBoards(authUser) : Promise.resolve([])
            const reviewPromise = authUser && canModerateBoards(userRole)
                ? fetchReviewBoards(authUser)
                : Promise.resolve([])

            const [approved, mine, shared, review] = await Promise.all([
                approvedPromise,
                minePromise,
                sharedPromise,
                reviewPromise,
            ])

            setBoardLibrary({
                mine: safeList(mine),
                shared: safeList(shared),
                approved: safeList(approved),
                review: safeList(review),
            })
        } catch (err) {
            console.error('Board hub load failed:', err)
            pushToast({
                title: 'Boards unavailable',
                message: err.message || 'Could not load board collections right now.',
                variant: 'warning',
            })
        } finally {
            setBoardLibraryLoading(false)
        }
    }

    async function handleSaveBoardTemplate(payload) {
        if (!authUser) {
            throw new Error('Sign in to save boards.')
        }

        const action = payload?.publicId
            ? updateBoardTemplate(authUser, payload.publicId, payload)
            : createBoardTemplate(authUser, payload)

        const board = await action
        await loadBoardHubData()
        pushToast({
            title: payload?.publicId ? 'Board updated' : 'Board saved',
            message: payload?.publicId ? 'Your board changes were saved.' : 'Your board was added to your library.',
            variant: 'success',
        })
        return board
    }

    async function handleSubmitBoard(publicId) {
        if (!authUser) {
            throw new Error('Sign in to submit boards.')
        }

        const board = await submitBoardTemplate(authUser, publicId)
        await loadBoardHubData()
        pushToast({
            title: 'Board submitted',
            message: 'Your board is now waiting for moderator review.',
            variant: 'success',
        })
        return board
    }

    async function handleDeleteBoard(publicId) {
        if (!authUser) {
            throw new Error('Sign in to delete boards.')
        }

        const board = await deleteBoardTemplate(authUser, publicId)
        await loadBoardHubData()
        pushToast({
            title: 'Board deleted',
            message: `"${board.title}" was removed from your library.`,
            variant: 'success',
        })
        return board
    }

    async function handleReviewBoard(publicId, decision) {
        if (!authUser) {
            throw new Error('Sign in to review boards.')
        }

        const board = await reviewBoardTemplate(authUser, publicId, decision)
        await loadBoardHubData()
        pushToast({
            title: decision === 'approve' ? 'Board approved' : 'Board rejected',
            message: decision === 'approve'
                ? 'The board was accepted into the approved list.'
                : 'The board was sent back to its author.',
            variant: decision === 'approve' ? 'success' : 'warning',
        })
        return board
    }

    async function handleRatingSaved(data) {
        if (data?.boardAvgRating !== undefined || data?.canRateBoard !== undefined) {
            setGame(data)
            if (data?.scores) {
                setLiveScores(safeList(data.scores))
            }
            return
        }

        try {
            await refreshSocial()
        } catch (refreshError) {
            console.error('Rating refresh error:', refreshError)
        }
    }

    async function refreshSocial() {
        const [scores, comments, avgRating] = await Promise.all([
            fetchScores(game?.scoreKey),
            fetchComments(),
            fetchAverageRating(),
        ])

        updateLiveSocial({ scores, comments, avgRating })
    }

    function updateLiveSocial(data) {
        setLiveScores(safeList(data.scores))
        setLiveComments(safeList(data.comments))
        setLiveRating(toNumber(data.avgRating, 0))
        setJustUpdated(true)
        setTimeout(() => setJustUpdated(false), 1500)
    }

    function openRegisterModal() {
        setShowAuthChoice(false)
        setShowRegisterModal(true)
    }

    function closeRegisterModal() {
        setShowRegisterModal(false)
    }

    function openLoginModal() {
        setShowAuthChoice(false)
        setShowLoginModal(true)
    }

    function closeLoginModal() {
        setShowLoginModal(false)
    }

    function openRegisterFromLogin() {
        setShowLoginModal(false)
        openRegisterModal()
    }

    function openLoginFromRegister() {
        setShowRegisterModal(false)
        openLoginModal()
    }

    function openBoardHub() {
        setShowBoardHub(true)
        loadBoardHubData()
    }

    function closeBoardHub() {
        setShowBoardHub(false)
    }

    function openProfileModal() {
        setShowProfileModal(true)
    }

    function closeProfileModal() {
        setShowProfileModal(false)
    }

    function handleWinNewGame() {
        setWinDismissed(true)
        setShowBoardHub(true)
        loadBoardHubData()
    }

    function closeChat() {
        setChatOpen(false)
    }

    function openChat() {
        if (!chatAvailable) {
            pushToast({
                title: 'AI unavailable',
                message: 'Assistant service is offline right now.',
                variant: 'info',
            })
            return
        }
        setChatOpen(true)
    }

    function handleAiBackgroundReply(content) {
        const normalized = (content || '').trim().replace(/\s+/g, ' ')
        const preview = normalized.slice(0, 88)
        pushToast({
            title: 'AI replied',
            message: preview ? `${preview}${normalized.length > 88 ? '...' : ''}` : 'The assistant sent a reply.',
            variant: 'success',
            duration: 4800,
        })
    }

    const activePlayer = playerName || game?.lastPlayer || game?.player || DEFAULT_PLAYER
    const isAuthenticated = sameUser(authUser, playerName)
    const isBoardModerator = canModerateBoards(userRole)
    const showWin = Boolean(game?.solved) && !winDismissed
    const rows = toNumber(game?.rows, 5)
    const cols = toNumber(game?.cols, 5)
    const moves = toNumber(game?.moves, 0)
    const avgRating = liveRating ?? toNumber(game?.avgRating, 0)
    const boardAverageRating = toNumber(game?.boardAvgRating, 0)
    const scores = liveScores ?? safeList(game?.scores)
    const comments = liveComments ?? safeList(game?.comments)
    const maxW = contentWidth(cols)
    const activeBoardTheme = findBoardTheme(boardThemes, boardThemeId)

    return {
        activeBoardTheme,
        activePlayer,
        applyProfile,
        authUser,
        avgRating,
        boardAverageRating,
        boardLibrary,
        boardLibraryLoading,
        boardThemes,
        boardRenderKey,
        canRateBoard: Boolean(game?.canRateBoard),
        chatAvailable,
        chatOpen,
        chatSessionKey,
        closeChat,
        closeLoginModal,
        closeBoardHub,
        closeProfileModal,
        closeRegisterModal,
        cols,
        commentInput,
        comments,
        error,
        game,
        handleGuestPlay,
        handleKeepLooking,
        handleLoginSuccess,
        handleLogout,
        handleMove,
        handleNameConfirm,
        handleReviewBoard,
        handleRegisterSuccess,
        handleDeleteBoard,
        handleSaveBoardTemplate,
        handleRatingSaved,
        handleSendComment,
        handleSubmitBoard,
        handleTemplateStart,
        handleWinNewGame,
        isAuthenticated,
        isBoardModerator,
        justUpdated,
        loadGame,
        loading,
        maxW,
        moves,
        dismissToast,
        pushToast,
        openChat,
        openLoginFromRegister,
        openLoginModal,
        openBoardHub,
        openProfileModal,
        openRegisterFromLogin,
        openRegisterModal,
        playerName,
        rows,
        scores,
        setCommentInput,
        showAuthChoice,
        showLoginModal,
        showBoardHub,
        showProfileModal,
        showRegisterModal,
        startingGame,
        toasts,
        showWin,
        totalSec,
        userRole,
        handleMoveError,
        handleAiBackgroundReply,
    }
}
