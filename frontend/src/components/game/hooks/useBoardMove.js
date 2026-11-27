import { makeMove } from '../../../api/game.js'

export default function useBoardMove({ player, onMove, onError }) {
  async function handleEdgeClick(row, col, horizontal) {
    try {
      const state = await makeMove({ row, col, horizontal, player })
      onMove(state)
    } catch (err) {
      console.error('Move error:', err)
      onError?.(err)
    }
  }

  return handleEdgeClick
}
