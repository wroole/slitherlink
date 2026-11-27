export const BOARD_THEMES = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Original neon board',
    colors: {
      boardBg: '#10101e',
      border: '#ffffff0f',
      line: '#a78bfa',
      hint: '#a78bfa',
      blocked: '#ffffff18',
      dot: '#4b4b6a',
      value: '#5a5a80',
      cell: '#0c0c18',
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    description: 'Deep green with warm lines',
    colors: {
      boardBg: '#0d1b16',
      border: '#8be8b41f',
      line: '#6ee7b7',
      hint: '#34d399',
      blocked: '#d1fae51f',
      dot: '#40685a',
      value: '#9ae6b4',
      cell: '#10251d',
    },
  },
  {
    id: 'ember',
    name: 'Ember',
    description: 'High contrast amber board',
    colors: {
      boardBg: '#1b1110',
      border: '#fb923c24',
      line: '#fb923c',
      hint: '#f59e0b',
      blocked: '#fed7aa24',
      dot: '#77503a',
      value: '#fdba74',
      cell: '#241513',
    },
  },
  {
    id: 'paper',
    name: 'Paper',
    description: 'Light paper puzzle sheet',
    colors: {
      boardBg: '#f5f1e8',
      border: '#2b2b2b24',
      line: '#2563eb',
      hint: '#3b82f6',
      blocked: '#1f293724',
      dot: '#4b5563',
      value: '#111827',
      cell: '#fffaf0',
    },
  },
]

export function findBoardTheme(themes, themeId) {
  return themes.find((theme) => theme.id === themeId) || themes[0] || BOARD_THEMES[0]
}
