import { useState } from 'react'
import { sendRating } from '../../../api/rating.js'
import { formatAverageRating } from '../../../utils.js'

export default function useWinRating({ avgRating, canRateBoard, player, onRated, onToast }) {
  const [selected, setSelected] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [locked, setLocked] = useState(false)
  const [info, setInfo] = useState(
    canRateBoard
      ? avgRating > 0
        ? `Board avg: ${formatAverageRating(avgRating)} / 5`
        : 'No board ratings yet.'
      : ''
  )

  async function handleRating(value) {
    if (locked || !canRateBoard) return
    setSelected(value)
    try {
      const data = await sendRating({ rating: value, player })
      const nextAverage = Number(data?.boardAvgRating || 0)
      setInfo(nextAverage > 0 ? `Board avg: ${formatAverageRating(nextAverage)} / 5` : 'Thanks for rating!')
      setLocked(true)
      onRated?.(data)
      onToast?.({
        title: 'Rating saved',
        message: 'Thanks for rating this board.',
        variant: 'success',
      })
    } catch {
      setInfo('Could not send rating.')
    }
  }

  return {
    handleRating,
    hovered,
    info,
    locked,
    selected,
    setHovered,
  }
}
