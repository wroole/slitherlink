import BoardList from './BoardList.jsx'

export default function ApprovedBoardsView({ boards, busyAction, loading, onPlay }) {
    return (
        <BoardList
            boards={boards}
            busyAction={busyAction}
            empty="No approved boards are available yet."
            loading={loading}
            onPlay={onPlay}
            subtitle={(board) => `approved board by @${board.authorUsername}`}
        />
    )
}
