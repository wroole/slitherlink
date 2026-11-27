import BoardList from './BoardList.jsx'

export default function MyBoardsView({ boards, busyAction, loading, onDelete, onEdit, onPlay, onSubmit }) {
    return (
        <BoardList
            boards={boards}
            busyAction={busyAction}
            empty="You have no saved boards yet."
            loading={loading}
            onDelete={onDelete}
            onEdit={onEdit}
            onPlay={onPlay}
            onSubmit={onSubmit}
            showOwnerActions
            subtitle={(board) => `by @${board.authorUsername}`}
        />
    )
}
