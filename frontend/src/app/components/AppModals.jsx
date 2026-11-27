import AiChat from '../../components/ai/AiChat.jsx'
import AuthChoiceModal from '../../components/auth/AuthChoiceModal.jsx'
import LoginModal from '../../components/auth/LoginModal.jsx'
import RegisterModal from '../../components/auth/RegisterModal.jsx'
import BoardHubModal from '../../components/boardHub/BoardHubModal.jsx'
import ProfileModal from '../../components/profile/ProfileModal.jsx'
import WinModal from '../../components/win/WinModal.jsx'

export default function AppModals({ controller }) {
    return (
        <>
            {controller.showAuthChoice && (
                <AuthChoiceModal
                    onRegister={controller.openRegisterModal}
                    onLogin={controller.openLoginModal}
                    onGuest={controller.handleGuestPlay}
                />
            )}

            {controller.showRegisterModal && (
                <RegisterModal
                    onClose={controller.closeRegisterModal}
                    onSuccess={controller.handleRegisterSuccess}
                    onLogin={controller.openLoginFromRegister}
                />
            )}

            {controller.showLoginModal && (
                <LoginModal
                    onClose={controller.closeLoginModal}
                    onSuccess={controller.handleLoginSuccess}
                    onRegister={controller.openRegisterFromLogin}
                />
            )}

            {controller.showBoardHub && (
                <BoardHubModal
                    onConfirm={controller.handleNameConfirm}
                    onBoardReview={controller.handleReviewBoard}
                    onBoardDelete={controller.handleDeleteBoard}
                    onBoardSave={controller.handleSaveBoardTemplate}
                    onBoardStart={controller.handleTemplateStart}
                    onBoardSubmit={controller.handleSubmitBoard}
                    onClose={controller.closeBoardHub}
                    onOpenRegister={controller.openRegisterModal}
                    onOpenLogin={controller.openLoginModal}
                    boardLibrary={controller.boardLibrary}
                    boardLibraryLoading={controller.boardLibraryLoading}
                    initialName={controller.playerName}
                    isAuthenticated={controller.isAuthenticated}
                    isBoardModerator={controller.isBoardModerator}
                    nameLocked={controller.isAuthenticated}
                />
            )}

            {controller.showProfileModal && (
                <ProfileModal
                    username={controller.playerName}
                    currentUsername={controller.authUser}
                    boardThemes={controller.boardThemes}
                    onProfileUpdated={controller.applyProfile}
                    onClose={controller.closeProfileModal}
                    onLogout={controller.handleLogout}
                    onToast={controller.pushToast}
                />
            )}

            {controller.showWin && (
                <WinModal
                    moves={controller.moves}
                    avgRating={controller.boardAverageRating}
                    boardTitle={controller.game?.boardTitle}
                    canRateBoard={controller.canRateBoard}
                    player={controller.activePlayer}
                    onNewGame={controller.handleWinNewGame}
                    onKeepLooking={controller.handleKeepLooking}
                    onRated={controller.handleRatingSaved}
                    onToast={controller.pushToast}
                />
            )}

            <AiChat
                key={controller.chatSessionKey}
                isOpen={controller.chatOpen}
                onClose={controller.closeChat}
                onBackgroundReply={controller.handleAiBackgroundReply}
            />
        </>
    )
}
