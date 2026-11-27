import BoardList from './BoardList.jsx'

export default function ReviewQueueView({ boards, busyAction, loading, onPlay, onReview }) {
    return (
        <BoardList
            boards={boards}
            busyAction={busyAction}
            empty="Review queue is empty."
            loading={loading}
            onPlay={onPlay}
            onReview={onReview}
            reviewMode
            subtitle={(board) => `submitted by @${board.authorUsername}`}
        />
    )
}
