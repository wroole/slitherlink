export const DEFAULT_DIFFICULTY = 'EASY'

export const DIFFICULTIES = [
    {
        value: 'RANDOM',
        label: 'Random',
        size: 'Any',
        icon: '?',
        desc: 'Standard or approved board',
        color: 'from-emerald-500 to-teal-500',
        border: 'border-emerald-500/30',
        bg: 'bg-emerald-500/10',
        text: 'text-emerald-400',
    },
    {
        value: 'EASY',
        label: 'Easy',
        size: '5\u00d75',
        icon: '\u25ce',
        desc: 'Perfect to start',
        color: 'from-gsaccent to-gsaccent2',
        border: 'border-gsaccent/30',
        bg: 'bg-gsaccent/10',
        text: 'text-gsaccent',
    },
    {
        value: 'MEDIUM',
        label: 'Medium',
        size: '7\u00d77',
        icon: '\u25c8',
        desc: 'Some challenge',
        color: 'from-amber-400 to-orange-500',
        border: 'border-amber-400/30',
        bg: 'bg-amber-400/10',
        text: 'text-amber-400',
    },
    {
        value: 'HARD',
        label: 'Hard',
        size: '10\u00d710',
        icon: '\u25c6',
        desc: 'For experts only',
        color: 'from-rose-500 to-pink-600',
        border: 'border-rose-500/30',
        bg: 'bg-rose-500/10',
        text: 'text-rose-400',
    },
]

export const VISIBILITY_OPTIONS = [
    { value: 'PRIVATE', label: 'Private' },
    { value: 'FRIENDS', label: 'Friends' },
    { value: 'PUBLIC', label: 'Public' },
]

export const SHARED_FILTERS = [
    { value: 'ALL', label: 'All' },
    { value: 'FRIENDS', label: 'Friends' },
    { value: 'PUBLIC', label: 'Public' },
]

export const DEFAULT_EDITOR_ROWS = 5
export const DEFAULT_EDITOR_COLS = 5
export const EDITOR_GRID_PADDING = 24
