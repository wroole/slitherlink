import { useEffect, useMemo, useState } from 'react'
import { checkUsername } from '../../../api/auth.js'
import {
    DEFAULT_DIFFICULTY,
    DIFFICULTIES,
    DEFAULT_EDITOR_COLS,
    DEFAULT_EDITOR_ROWS,
    EDITOR_GRID_PADDING,
} from '../constants.js'
import { cloneCells, clampDimension, createGrid, cycleClue, resizeGrid } from '../gridHelpers.js'

export default function useBoardHubModal({
    boardLibrary,
    initialName,
    isAuthenticated,
    isBoardModerator,
    nameLocked,
    onBoardDelete,
    onBoardReview,
    onBoardSave,
    onBoardStart,
    onBoardSubmit,
    onClose,
    onConfirm,
}) {
    const stored = localStorage.getItem('slitherlink_player') || ''
    const locked = nameLocked && Boolean(initialName) && initialName !== 'Anonymous'
    const [activeView, setActiveView] = useState('quick')
    const [nameInput, setNameInput] = useState(initialName || stored)
    const [difficulty, setDifficulty] = useState(DEFAULT_DIFFICULTY)
    const [checking, setChecking] = useState(false)
    const [error, setError] = useState('')
    const [busyAction, setBusyAction] = useState('')
    const [sharedFilter, setSharedFilter] = useState('ALL')
    const [pendingDeleteBoard, setPendingDeleteBoard] = useState(null)

    const [editorPublicId, setEditorPublicId] = useState('')
    const [editorTitle, setEditorTitle] = useState('')
    const [editorDescription, setEditorDescription] = useState('')
    const [editorRows, setEditorRows] = useState(DEFAULT_EDITOR_ROWS)
    const [editorCols, setEditorCols] = useState(DEFAULT_EDITOR_COLS)
    const [editorVisibility, setEditorVisibility] = useState('PRIVATE')
    const [editorStatus, setEditorStatus] = useState('DRAFT')
    const [editorCells, setEditorCells] = useState(() => createGrid(DEFAULT_EDITOR_ROWS, DEFAULT_EDITOR_COLS))

    const editorGridMetrics = useMemo(() => {
        const longestSide = Math.max(editorRows, editorCols, 1)
        const cellSize = longestSide >= 13 ? 40 : 42
        const gap = longestSide >= 13 ? 8 : 10
        const maxWidth = editorCols * cellSize + Math.max(0, editorCols - 1) * gap + EDITOR_GRID_PADDING

        return { gap, maxWidth }
    }, [editorRows, editorCols])

    const selectedDifficulty = useMemo(
        () => DIFFICULTIES.find((item) => item.value === difficulty) || DIFFICULTIES[1],
        [difficulty]
    )

    const tabs = useMemo(() => {
        const items = [{ id: 'quick', label: 'Quick Start' }]
        if (isAuthenticated) {
            items.push({ id: 'mine', label: 'My Boards' })
            items.push({ id: 'shared', label: 'Shared' })
        }
        items.push({ id: 'approved', label: 'Approved' })
        if (isBoardModerator) {
            items.push({ id: 'review', label: 'Review' })
        }
        return items
    }, [isAuthenticated, isBoardModerator])

    const filteredSharedBoards = useMemo(() => {
        const boards = Array.isArray(boardLibrary.shared) ? boardLibrary.shared : []
        if (sharedFilter === 'ALL') {
            return boards
        }
        return boards.filter((board) => board.visibility === sharedFilter)
    }, [boardLibrary.shared, sharedFilter])

    useEffect(() => {
        if (initialName && initialName !== nameInput) {
            setNameInput(initialName)
        }
    }, [initialName, nameInput])

    useEffect(() => {
        function handleKeyDown(event) {
            if (event.key === 'Escape') {
                if (pendingDeleteBoard) {
                    setPendingDeleteBoard(null)
                    return
                }
                onClose?.()
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [onClose, pendingDeleteBoard])

    function resetEditor(board = null) {
        if (!board) {
            setEditorPublicId('')
            setEditorTitle('')
            setEditorDescription('')
            setEditorRows(DEFAULT_EDITOR_ROWS)
            setEditorCols(DEFAULT_EDITOR_COLS)
            setEditorVisibility('PRIVATE')
            setEditorStatus('DRAFT')
            setEditorCells(createGrid(DEFAULT_EDITOR_ROWS, DEFAULT_EDITOR_COLS))
            return
        }

        const nextRows = clampDimension(board.rows, DEFAULT_EDITOR_ROWS)
        const nextCols = clampDimension(board.cols, DEFAULT_EDITOR_COLS)
        setEditorPublicId(board.publicId || '')
        setEditorTitle(board.title || '')
        setEditorDescription(board.description || '')
        setEditorRows(nextRows)
        setEditorCols(nextCols)
        setEditorVisibility(board.visibility || 'PRIVATE')
        setEditorStatus(board.status || 'DRAFT')
        setEditorCells(cloneCells(board.cells, nextRows, nextCols))
    }

    function openBlankEditor() {
        resetEditor()
        setActiveView('editor')
        setError('')
    }

    function openBoardEditor(board) {
        resetEditor(board)
        setActiveView('editor')
        setError('')
    }

    function handleEditorRowsChange(value) {
        const nextRows = clampDimension(value, editorRows)
        setEditorRows(nextRows)
        setEditorCells((current) => resizeGrid(current, nextRows, editorCols))
    }

    function handleEditorColsChange(value) {
        const nextCols = clampDimension(value, editorCols)
        setEditorCols(nextCols)
        setEditorCells((current) => resizeGrid(current, editorRows, nextCols))
    }

    function toggleEditorCell(rowIndex, colIndex) {
        setEditorCells((current) =>
            current.map((row, currentRow) =>
                row.map((value, currentCol) =>
                    currentRow === rowIndex && currentCol === colIndex ? cycleClue(value) : value
                )
            )
        )
    }

    async function resolvePlayerName() {
        const nextName = (locked ? initialName : nameInput).trim()
        if (!nextName) {
            setError('Enter a player name first.')
            return null
        }

        if (locked) {
            setError('')
            return nextName
        }

        setChecking(true)
        setError('')
        try {
            const taken = await checkUsername(nextName)
            if (taken) {
                setError('This username is registered. Pick another name or sign in.')
                return null
            }
            return nextName
        } catch (err) {
            console.error('Username check failed:', err)
            return nextName
        } finally {
            setChecking(false)
        }
    }

    async function handleQuickStart() {
        const playerName = await resolvePlayerName()
        if (!playerName) {
            return
        }
        try {
            await onConfirm?.({ name: playerName, difficulty })
        } catch (err) {
            setError(err.message || 'Could not start a new game.')
        }
    }

    async function handlePlayBoard(board) {
        const playerName = await resolvePlayerName()
        if (!playerName) {
            return
        }

        setBusyAction(board.publicId)
        setError('')
        try {
            await onBoardStart?.({ name: playerName, publicId: board.publicId })
        } catch (err) {
            setError(err.message || 'Could not start that board.')
        } finally {
            setBusyAction('')
        }
    }

    async function handleSaveBoard() {
        setBusyAction(editorPublicId || 'new-board')
        setError('')
        try {
            const board = await onBoardSave?.({
                publicId: editorPublicId || undefined,
                title: editorTitle,
                description: editorDescription,
                visibility: editorVisibility,
                cells: editorCells,
            })
            if (board) {
                resetEditor(board)
                setActiveView('mine')
            }
        } catch (err) {
            setError(err.message || 'Board save failed.')
        } finally {
            setBusyAction('')
        }
    }

    async function confirmDeleteBoard() {
        const board = pendingDeleteBoard
        if (!board?.publicId) {
            return
        }

        setBusyAction(`delete-${board.publicId}`)
        setError('')
        try {
            await onBoardDelete?.(board.publicId)
            setPendingDeleteBoard(null)
            if (editorPublicId === board.publicId) {
                resetEditor()
            }
        } catch (err) {
            setError(err.message || 'Board delete failed.')
        } finally {
            setBusyAction('')
        }
    }

    async function handleSubmitCurrentBoard(boardId) {
        if (!boardId) {
            setError('Save the board before submitting it.')
            return
        }

        setBusyAction(`submit-${boardId}`)
        setError('')
        try {
            await onBoardSubmit?.(boardId)
            setActiveView(isBoardModerator ? 'review' : 'mine')
        } catch (err) {
            setError(err.message || 'Board submit failed.')
        } finally {
            setBusyAction('')
        }
    }

    async function handleReview(board, decision) {
        setBusyAction(`${decision}-${board.publicId}`)
        setError('')
        try {
            await onBoardReview?.(board.publicId, decision)
        } catch (err) {
            setError(err.message || 'Board review failed.')
        } finally {
            setBusyAction('')
        }
    }

    return {
        activeView,
        busyAction,
        checking,
        confirmDeleteBoard,
        difficulty,
        editorCells,
        editorCols,
        editorDescription,
        editorGridMetrics,
        editorPublicId,
        editorRows,
        editorStatus,
        editorTitle,
        editorVisibility,
        error,
        filteredSharedBoards,
        handleEditorColsChange,
        handleEditorRowsChange,
        handlePlayBoard,
        handleQuickStart,
        handleReview,
        handleSaveBoard,
        handleSubmitCurrentBoard,
        locked,
        nameInput,
        openBlankEditor,
        openBoardEditor,
        pendingDeleteBoard,
        resetEditor,
        selectedDifficulty,
        setActiveView,
        setEditorDescription,
        setEditorTitle,
        setEditorVisibility,
        setNameInput,
        setDifficulty,
        setPendingDeleteBoard,
        setSharedFilter,
        sharedFilter,
        tabs,
        toggleEditorCell,
    }
}
