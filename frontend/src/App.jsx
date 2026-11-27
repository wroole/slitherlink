import AppErrorScreen from './app/components/AppErrorScreen.jsx'
import AppHeader from './app/components/AppHeader.jsx'
import AppLoadingScreen from './app/components/AppLoadingScreen.jsx'
import AppModals from './app/components/AppModals.jsx'
import AppToastViewport from './app/components/AppToastViewport.jsx'
import useAppController from './app/hooks/useAppController.js'
import CommentsSection from './components/comments/CommentsSection.jsx'
import Board from './components/game/Board.jsx'
import GameSidebar from './components/gameSidebar/GameSidebar.jsx'
import LeaderboardPanel from './components/leaderboard/LeaderboardPanel.jsx'

export default function App() {
    const controller = useAppController()

    if (controller.loading) {
        return <AppLoadingScreen />
    }

    if (controller.error || !controller.game) {
        return <AppErrorScreen error={controller.error} onRetry={controller.loadGame} />
    }

    return (
        <div
            className="bg-gsbg text-gstext font-sans"
            style={{
                backgroundImage:
                    'radial-gradient(ellipse 60% 40% at 20% 10%, #7c5cfc0d 0%, transparent 60%), radial-gradient(ellipse 50% 30% at 80% 80%, #4f9eff08 0%, transparent 60%)',
                minHeight: '100vh',
                width: '100%',
            }}
        >
            <div
                className="mx-auto flex min-h-screen w-full flex-col items-center gap-8 px-4 py-8"
                style={{ maxWidth: controller.maxW }}
            >
                <AppModals controller={controller} />
                <AppToastViewport toasts={controller.toasts} onDismiss={controller.dismissToast} />
                <AppHeader />

                <div className="grid w-full grid-cols-1 items-start gap-5 lg:grid-cols-[210px_auto_210px]">
                    <GameSidebar controller={controller} />

                    <main className="min-w-0 gs-panel-entrance flex justify-center overflow-x-auto">
                        {controller.startingGame ? (
                            <div
                                className="board-shell flex min-h-[360px] w-full items-center justify-center rounded-xl border border-gsborder bg-gssurface"
                                style={{
                                    maxWidth: controller.maxW,
                                    borderColor: controller.activeBoardTheme.colors.border,
                                    backgroundColor: controller.activeBoardTheme.colors.boardBg,
                                }}
                            >
                                <p className="font-mono text-sm text-gsmuted">Loading board...</p>
                            </div>
                        ) : (
                            <Board
                                key={controller.boardRenderKey}
                                rows={controller.rows}
                                cols={controller.cols}
                                hEdges={controller.game.hEdges}
                                vEdges={controller.game.vEdges}
                                cells={controller.game.cells}
                                player={controller.activePlayer}
                                theme={controller.activeBoardTheme}
                                onMove={controller.handleMove}
                                onMoveError={controller.handleMoveError}
                            />
                        )}
                    </main>

                    <LeaderboardPanel controller={controller} />
                </div>

                <CommentsSection controller={controller} />

                <div className="fixed bottom-5 right-4 z-[998] flex max-w-[calc(100vw-2rem)] flex-col items-end gap-3 sm:bottom-8 sm:right-8">
                    <div className="ai-helper-callout relative w-64 rounded-lg border border-gsborder2 bg-gssurface/95 px-4 py-3 text-left shadow-[0_14px_42px_rgba(5,6,18,0.46)] backdrop-blur-md sm:w-72">
                        <div className="flex items-start gap-3">
                            <span
                                className={`mt-1.5 h-2.5 w-2.5 flex-none rounded-full ${
                                    controller.chatAvailable
                                        ? 'bg-emerald-300 shadow-[0_0_14px_rgba(110,231,183,0.8)]'
                                        : 'bg-amber-300 shadow-[0_0_14px_rgba(252,211,77,0.7)]'
                                }`}
                            />
                            <div>
                                <p className="text-sm font-semibold leading-5 text-gstext">Need a hint?</p>
                                <p className="mt-1 text-xs leading-5 text-gsmuted">
                                    Ask AI about rules, next moves, custom boards, scores, and profile features.
                                </p>
                            </div>
                        </div>
                        <span className="absolute -bottom-2 right-7 h-4 w-4 rotate-45 border-b border-r border-gsborder2 bg-gssurface" />
                    </div>

                    <button
                        type="button"
                        onClick={controller.openChat}
                        className="ai-helper-button flex h-14 w-14 items-center justify-center rounded-full border-2 border-gsborder2 bg-gradient-to-br from-gsaccent to-gsaccent2 font-bold text-white shadow-[0_8px_32px_rgba(124,92,252,0.4)] transition hover:scale-105"
                        title={controller.chatAvailable ? 'Ask AI Assistant' : 'AI Assistant unavailable'}
                        aria-label={controller.chatAvailable ? 'Ask AI Assistant' : 'AI Assistant unavailable'}
                    >
                        AI
                    </button>
                </div>
            </div>
        </div>
    )
}
