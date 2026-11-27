import { VISIBILITY_OPTIONS } from './constants.js'

export function statusTone(status) {
    if (status === 'APPROVED') return 'border-emerald-500/25 bg-emerald-500/10 text-emerald-200'
    if (status === 'SUBMITTED') return 'border-amber-500/25 bg-amber-500/10 text-amber-200'
    if (status === 'REJECTED') return 'border-rose-500/25 bg-rose-500/10 text-rose-200'
    if (status === 'SOLVING') return 'border-sky-500/25 bg-sky-500/10 text-sky-200'
    return 'border-white/10 bg-white/[0.04] text-slate-300'
}

export function prettifyLabel(value) {
    if (!value) {
        return ''
    }
    if (value === 'SOLVING') {
        return 'Ready'
    }
    if (value === 'SUBMITTED') {
        return 'In review'
    }
    if (value === 'REJECTED') {
        return 'Needs update'
    }
    return value.charAt(0) + value.slice(1).toLowerCase()
}

export function visibilityLabel(value) {
    const option = VISIBILITY_OPTIONS.find((item) => item.value === value)
    return option?.label || prettifyLabel(value)
}
