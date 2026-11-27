import useBoardHubModal from './hooks/useBoardHubModal.js'
import ApprovedBoardsView from './components/ApprovedBoardsView.jsx'
import AuthPrompt from './components/AuthPrompt.jsx'
import BoardEditorView from './components/BoardEditorView.jsx'
import DeleteBoardDialog from './components/DeleteBoardDialog.jsx'
import BoardHubShell from './components/BoardHubShell.jsx'
import MyBoardsView from './components/MyBoardsView.jsx'
import QuickStartView from './components/QuickStartView.jsx'
import ReviewQueueView from './components/ReviewQueueView.jsx'
import SharedBoardsView from './components/SharedBoardsView.jsx'

export default function BoardHubModal({
    onConfirm,
    onClose,
    onOpenRegister,
    onOpenLogin,
    onBoardStart,
    onBoardSave,
    onBoardSubmit,
    onBoardReview,
    onBoardDelete,
    initialName = '',
    nameLocked = false,
    isAuthenticated = false,
    isBoardModerator = false,
    boardLibrary = { mine: [], shared: [], approved: [], review: [] },
    boardLibraryLoading = false,
}) {
    const modal = useBoardHubModal({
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
    })

    function renderContent() {
        if (modal.activeView === 'quick') {
            return (
                <QuickStartView
                    checking={modal.checking}
                    difficulty={modal.difficulty}
                    initialName={initialName}
                    locked={modal.locked}
                    nameInput={modal.nameInput}
                    onOpenLogin={onOpenLogin}
                    onOpenRegister={onOpenRegister}
                    onQuickStart={modal.handleQuickStart}
                    selectedDifficulty={modal.selectedDifficulty}
                    setDifficulty={modal.setDifficulty}
                    setNameInput={modal.setNameInput}
                />
            )
        }

        if (modal.activeView === 'mine') {
            return isAuthenticated ? (
                <MyBoardsView
                    boards={boardLibrary.mine || []}
                    busyAction={modal.busyAction}
                    loading={boardLibraryLoading}
                    onDelete={modal.setPendingDeleteBoard}
                    onEdit={modal.openBoardEditor}
                    onPlay={modal.handlePlayBoard}
                    onSubmit={modal.handleSubmitCurrentBoard}
                />
            ) : (
                <AuthPrompt onOpenLogin={onOpenLogin} onOpenRegister={onOpenRegister} />
            )
        }

        if (modal.activeView === 'shared') {
            return (
                <SharedBoardsView
                    boards={modal.filteredSharedBoards}
                    busyAction={modal.busyAction}
                    isAuthenticated={isAuthenticated}
                    loading={boardLibraryLoading}
                    onDelete={modal.setPendingDeleteBoard}
                    onEdit={modal.openBoardEditor}
                    onOpenLogin={onOpenLogin}
                    onOpenRegister={onOpenRegister}
                    onPlay={modal.handlePlayBoard}
                    onReview={modal.handleReview}
                    onSubmit={modal.handleSubmitCurrentBoard}
                    setSharedFilter={modal.setSharedFilter}
                    sharedFilter={modal.sharedFilter}
                />
            )
        }

        if (modal.activeView === 'approved') {
            return (
                <ApprovedBoardsView
                    boards={boardLibrary.approved || []}
                    busyAction={modal.busyAction}
                    loading={boardLibraryLoading}
                    onPlay={modal.handlePlayBoard}
                />
            )
        }

        if (modal.activeView === 'editor') {
            return (
                <BoardEditorView
                    busyAction={modal.busyAction}
                    editorCells={modal.editorCells}
                    editorCols={modal.editorCols}
                    editorDescription={modal.editorDescription}
                    editorGridMetrics={modal.editorGridMetrics}
                    editorPublicId={modal.editorPublicId}
                    editorRows={modal.editorRows}
                    editorStatus={modal.editorStatus}
                    editorTitle={modal.editorTitle}
                    editorVisibility={modal.editorVisibility}
                    isAuthenticated={isAuthenticated}
                    onBack={() => modal.setActiveView('mine')}
                    onOpenLogin={onOpenLogin}
                    onOpenRegister={onOpenRegister}
                    onReset={() => modal.resetEditor()}
                    onSave={modal.handleSaveBoard}
                    onSubmit={modal.handleSubmitCurrentBoard}
                    onToggleCell={modal.toggleEditorCell}
                    setCols={modal.handleEditorColsChange}
                    setEditorDescription={modal.setEditorDescription}
                    setEditorTitle={modal.setEditorTitle}
                    setEditorVisibility={modal.setEditorVisibility}
                    setRows={modal.handleEditorRowsChange}
                />
            )
        }

        if (modal.activeView === 'review') {
            return (
                <ReviewQueueView
                    boards={boardLibrary.review || []}
                    busyAction={modal.busyAction}
                    loading={boardLibraryLoading}
                    onPlay={modal.handlePlayBoard}
                    onReview={modal.handleReview}
                />
            )
        }

        return null
    }

    const isEditor = modal.activeView === 'editor'

    return (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-[#080810d1] px-3 py-4 backdrop-blur-sm">
            <BoardHubShell
                activeView={modal.activeView}
                error={modal.error}
                isAuthenticated={isAuthenticated}
                isEditor={isEditor}
                onClose={onClose}
                onCreateBoard={modal.openBlankEditor}
                setActiveView={modal.setActiveView}
                tabs={modal.tabs}
            >
                {renderContent()}
            </BoardHubShell>

            <DeleteBoardDialog
                board={modal.pendingDeleteBoard}
                busyAction={modal.busyAction}
                onCancel={() => modal.setPendingDeleteBoard(null)}
                onConfirm={modal.confirmDeleteBoard}
            />
        </div>
    )
}
